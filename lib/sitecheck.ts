// Free brand and site check behind /work/check. Rule-based only: fetch one page and its
// robots.txt and sitemap, read the HTML, score what a customer and Google see first.
import { lookup } from "node:dns/promises";
import net from "node:net";

export type Status = "pass" | "warn" | "fail";
export type Check = { id: string; group: Group; label: string; status: Status; detail: string; fix?: string; weight: number };
export type Group = "First look" | "Google" | "Sharing" | "Getting in touch";
export type Report = {
  url: string;
  host: string;
  score: number;
  ms: number;
  readAs: "bot" | "browser";
  partial: boolean;
  snippet: { title: string; description: string; url: string };
  share: { title: string; description: string; image: string | null };
  checks: Check[];
};

const UA = "Mozilla/5.0 (compatible; ParamSiteCheck/1.0; +https://paramminhas.com/work/check)";
// Second try for sites that turn away unknown bots: read the page the way a phone browser would.
const BROWSER_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const MAX_BYTES = 3_000_000;

// Bot walls and challenge pages. Scoring one of these would grade the wall, not the site.
const BLOCKED = /<title>\s*(just a moment|attention required|access denied|request rejected|pardon our interruption|are you a robot)|cf-chl-|challenge-platform|_incapsula_resource|px-captcha|captcha-delivery\.com|datadome|perimeterx|validatecaptcha|opfcaptcha|robot check|verify you are (a )?human|are you a human/i;
function looksBlocked(status: number, body: string) {
  if (status === 403 || status === 429 || status === 503) return true;
  // AWS WAF and similar answer 202 with a tiny script page that only a real browser can solve.
  if (status === 202 && body.length < 20_000) return true;
  if (body.length < 60_000 && BLOCKED.test(body)) return true;
  const t = (body.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "").trim().toLowerCase();
  if (/^(site maintenance|maintenance|blocked|forbidden|error|robot check)$/.test(t)) return true;
  const words = body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, " ").replace(/\s+/g, " ").trim();
  return body.length < 10_000 && words.length < 40 && /<script/i.test(body);
}

// Reads only the headers of a picture, so a slow or heavy share image doesn't time out the check.
async function imageOk(u: string) {
  try {
    const url = await safeUrl(u);
    const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
    res.body?.cancel().catch(() => {});
    return res.ok && /^image\//i.test(res.headers.get("content-type") || "image/");
  } catch {
    return false;
  }
}

function privateIp(ip: string) {
  if (net.isIPv4(ip)) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 198 && (b === 18 || b === 19)) || a >= 224
    );
  }
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return privateIp(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe8") || v.startsWith("fe9") || v.startsWith("fea") || v.startsWith("feb");
}

async function safeUrl(raw: string): Promise<URL> {
  const u = new URL(raw);
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("bad_url");
  if (u.port && u.port !== "80" && u.port !== "443") throw new Error("bad_url");
  if (u.username || u.password) throw new Error("bad_url");
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (net.isIP(host)) {
    if (privateIp(host)) throw new Error("bad_url");
  } else {
    if (!host.includes(".") || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("bad_url");
    const addrs = await lookup(host, { all: true });
    if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new Error("bad_url");
  }
  return u;
}

async function get(raw: string, timeoutMs = 9000, ua = UA) {
  let url = await safeUrl(raw);
  const t0 = Date.now();
  for (let hop = 0; hop < 5; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      headers: { "User-Agent": ua, Accept: "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en-IN,en;q=0.9" },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      url = await safeUrl(new URL(res.headers.get("location")!, url).toString());
      continue;
    }
    let body = "";
    let cut = false;
    if (res.body) {
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let n = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        n += value.length;
        body += dec.decode(value, { stream: true });
        if (n > MAX_BYTES) {
          reader.cancel().catch(() => {});
          cut = true;
          break;
        }
      }
    }
    return { url, status: res.status, headers: res.headers, body, ms: Date.now() - t0, bytes: body.length, cut };
  }
  throw new Error("too_many_redirects");
}

const decode = (s: string) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();

function tags(html: string, name: string) {
  return html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) || [];
}
function attr(tag: string, a: string) {
  const m = tag.match(new RegExp(`\\b${a}\\s*=\\s*("([^"]*)"|'([^']*)'|([^\\s>]+))`, "i"));
  return m ? decode(m[2] ?? m[3] ?? m[4] ?? "") : null;
}
function meta(html: string, key: string) {
  for (const t of tags(html, "meta")) {
    const k = (attr(t, "name") || attr(t, "property") || "").toLowerCase();
    if (k === key) return attr(t, "content");
  }
  return null;
}
function link(html: string, rel: string) {
  for (const t of tags(html, "link")) {
    const r = (attr(t, "rel") || "").toLowerCase().split(/\s+/);
    if (r.includes(rel)) return attr(t, "href");
  }
  return null;
}

// Fetches a side file. "walled" means the site refused us (403/429/503), which is not the same as missing.
async function exists(u: string) {
  try {
    const r = await get(u, 5000);
    if (r.status === 403 || r.status === 429 || r.status === 503) return "walled" as const;
    return r.status >= 200 && r.status < 300 ? r : null;
  } catch {
    return null;
  }
}

export async function checkSite(input: string): Promise<Report> {
  let raw = input.trim();
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  let page = await get(raw);
  let readAs: "bot" | "browser" = "bot";
  if (looksBlocked(page.status, page.body)) {
    page = await get(raw, 9000, BROWSER_UA);
    readAs = "browser";
    if (looksBlocked(page.status, page.body)) throw new Error("blocked");
  }
  if (page.status >= 400) throw new Error(`status_${page.status}`);
  if (page.body.trim().length < 200) throw new Error("empty");
  const html = page.body;
  // The whole <head>, however much inline CSS comes first (Flipkart puts its title 430 KB in).
  const headEnd = html.search(/<\/head>/i);
  const head = headEnd > 0 ? html.slice(0, headEnd) : html.slice(0, 600_000);
  const base = page.url;
  const abs = (h: string | null) => {
    if (!h) return null;
    try {
      return new URL(h, base).toString();
    } catch {
      return null;
    }
  };

  const title = decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
  const desc = meta(head, "description") || "";
  const ogTitle = meta(head, "og:title");
  const ogDesc = meta(head, "og:description");
  const ogImage = abs(meta(head, "og:image") || meta(head, "og:image:url"));
  const twCard = meta(head, "twitter:card");
  const viewport = meta(head, "viewport");
  const canonical = link(head, "canonical");
  const icon = link(head, "icon") || link(head, "shortcut") || link(head, "apple-touch-icon");
  const robotsMeta = (meta(head, "robots") || "") + " " + (page.headers.get("x-robots-tag") || "");
  const lang = html.match(/<html\b[^>]*\blang\s*=\s*["']?([a-zA-Z-]+)/i)?.[1] || null;
  const h1s = (html.match(/<h1\b/gi) || []).length;
  const ld = html.match(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || [];
  const ldTypes = Array.from(new Set(ld.flatMap((b) => Array.from(b.matchAll(/"@type"\s*:\s*"([^"]+)"/g)).map((m) => m[1])))).slice(0, 6);
  const imgs = tags(html, "img");
  const noAlt = imgs.filter((t) => attr(t, "alt") === null).length;
  const contact = {
    email: /href\s*=\s*["']mailto:/i.test(html),
    phone: /href\s*=\s*["']tel:/i.test(html),
    whatsapp: /wa\.me\/|api\.whatsapp\.com|whatsapp:\/\//i.test(html),
    form: /<form\b/i.test(html),
    booking: /calendly\.com|cal\.com\/|calendar\.app\.google|zcal\.co|tidycal\.com/i.test(html),
  };
  const analytics = /googletagmanager\.com|google-analytics\.com|gtag\(|plausible\.io|_vercel\/insights|connect\.facebook\.net|clarity\.ms|posthog|segment\.com|umami|vercel-scripts\.com|@vercel\/analytics|vercel-insights/i.test(html);
  const textLen = decode(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")).length;

  const origin = `${base.protocol}//${base.host}`;
  const [robotsRes, sitemapRes, ogOk] = await Promise.all([
    exists(origin + "/robots.txt"),
    exists(origin + "/sitemap.xml"),
    ogImage && /^https?:/.test(ogImage) ? imageOk(ogImage) : Promise.resolve(false),
  ]);
  // Big sites list their sitemaps in robots.txt instead of at /sitemap.xml.
  const walled = robotsRes === "walled" || sitemapRes === "walled";
  const robots = robotsRes === "walled" ? null : robotsRes;
  const sitemapXml = sitemapRes === "walled" ? null : sitemapRes;
  const sitemap = sitemapXml || (robots && /^\s*sitemap\s*:/im.test(robots.body) ? robots : null);

  const c: Check[] = [];
  const add = (x: Check) => c.push(x);
  const kb = Math.round(page.bytes / 1024);

  add({ id: "https", group: "First look", weight: 8, label: "Secure (https)", status: base.protocol === "https:" ? "pass" : "fail",
    detail: base.protocol === "https:" ? "Browsers show your site as secure." : "Browsers mark your site as Not secure.",
    fix: "Turn on HTTPS with your host. Most do it for free." });
  add({ id: "speed", group: "First look", weight: 8, label: "Responds quickly",
    status: page.ms < 1200 ? "pass" : page.ms < 2500 ? "warn" : "fail",
    detail: `The page answered in ${(page.ms / 1000).toFixed(1)}s from our server.`,
    fix: "Cache the page at the edge (Vercel, Netlify, Cloudflare) and trim heavy scripts." });
  add({ id: "weight", group: "First look", weight: 4, label: "Light page", status: kb < 300 ? "pass" : kb < 900 ? "warn" : "fail",
    detail: `The page's HTML is ${kb} KB before images.`, fix: "Move inline scripts and data out of the page and load them later." });
  add({ id: "mobile", group: "First look", weight: 8, label: "Made for phones", status: viewport && /width\s*=\s*device-width/i.test(viewport) ? "pass" : "fail",
    detail: viewport ? `Viewport is set to "${viewport}".` : "There's no mobile viewport tag, so phones show a zoomed-out desktop page.",
    fix: 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.' });
  add({ id: "words", group: "First look", weight: 6, label: "Says what you do in the HTML", status: textLen > 600 ? "pass" : textLen > 150 ? "warn" : "fail",
    detail: textLen > 600 ? "Search engines and AI assistants can read your words." : "Most of your words load through JavaScript, so Google and ChatGPT see a near-empty page.",
    fix: "Render the headline and the main copy on the server." });
  add({ id: "h1", group: "First look", weight: 4, label: "One clear headline", status: h1s === 1 ? "pass" : h1s === 0 ? "fail" : "warn",
    detail: h1s === 1 ? "The page has one main headline." : h1s === 0 ? "There's no main headline (h1)." : `There are ${h1s} main headlines, so none of them stands out.`,
    fix: "Use one h1 that says what you do and for whom." });

  add({ id: "title", group: "Google", weight: 9, label: "Title on Google", status: !title ? "fail" : title.length < 15 || title.length > 65 ? "warn" : "pass",
    detail: title ? `"${title}" (${title.length} characters).` : "There's no page title.",
    fix: "Write 30 to 60 characters: what you do, for whom, and your name." });
  add({ id: "desc", group: "Google", weight: 7, label: "Description on Google", status: !desc ? "fail" : desc.length < 70 || desc.length > 165 ? "warn" : "pass",
    detail: desc ? `${desc.length} characters.` : "There's no description, so Google picks a random line from the page.",
    fix: "Write 120 to 160 characters that make someone click." });
  add({ id: "index", group: "Google", weight: 9, label: "Allowed on Google", status: /noindex/i.test(robotsMeta) ? "fail" : "pass",
    detail: /noindex/i.test(robotsMeta) ? "This page tells Google not to list it." : "Google is allowed to list this page.",
    fix: "Remove the noindex tag." });
  add({ id: "ld", group: "Google", weight: 6, label: "Structured data", status: ld.length ? "pass" : "fail",
    detail: ld.length ? `Found ${ldTypes.join(", ") || "JSON-LD"}.` : "Google and AI assistants have no structured facts about you (name, logo, location, offers).",
    fix: "Add Organization or LocalBusiness JSON-LD with your name, logo, links and address." });
  add({ id: "canonical", group: "Google", weight: 3, label: "Canonical address", status: canonical ? "pass" : "warn",
    detail: canonical ? `Points to ${canonical}.` : "No canonical tag, so www, non-www and tracking links can split your ranking.",
    fix: "Add a canonical link to the one address you want indexed." });
  add({ id: "sitemap", group: "Google", weight: walled && !(robots && sitemap) ? 0 : 4, label: "Sitemap and robots.txt",
    status: robots && sitemap ? "pass" : walled || robots || sitemap ? "warn" : "fail",
    detail: walled && !(robots && sitemap)
      ? "The site turned our checker away from these files, so we can't tell. Not counted in the score."
      : `robots.txt ${robots ? "found" : "missing"}, sitemap ${sitemap ? "found" : "missing"}.`,
    fix: "Publish both so Google finds every page." });
  add({ id: "lang", group: "Google", weight: 2, label: "Language set", status: lang ? "pass" : "warn",
    detail: lang ? `Language is ${lang}.` : "The page doesn't say what language it is in.", fix: 'Add lang="en" to the html tag.' });
  add({ id: "alt", group: "Google", weight: 3, label: "Images described", status: noAlt === 0 ? "pass" : noAlt <= 3 ? "warn" : "fail",
    detail: imgs.length ? `${imgs.length - noAlt} of ${imgs.length} images have alt text.` : "No images in the HTML.",
    fix: "Give each image a short alt text. It helps image search and screen readers." });

  add({ id: "og", group: "Sharing", weight: 8, label: "Share card on WhatsApp and LinkedIn", status: ogTitle && ogImage && ogOk ? "pass" : ogTitle || ogImage ? "warn" : "fail",
    detail: ogTitle && ogImage && ogOk ? "Links to your site show a title and picture." : !ogImage ? "Links to your site show no picture when shared." : !ogOk ? "The share picture doesn't load." : "The share card has no title.",
    fix: "Add og:title, og:description and a 1200x630 og:image." });
  add({ id: "twitter", group: "Sharing", weight: 2, label: "Large card on X", status: twCard ? "pass" : "warn",
    detail: twCard ? `Card type ${twCard}.` : "No twitter:card tag.", fix: 'Add <meta name="twitter:card" content="summary_large_image">.' });
  add({ id: "icon", group: "Sharing", weight: 3, label: "Favicon", status: icon ? "pass" : "warn",
    detail: icon ? "Tabs and bookmarks show your icon." : "No icon link, so tabs show a blank square.", fix: "Add a favicon and an apple-touch-icon." });

  const ways = Object.entries(contact).filter(([, v]) => v).map(([k]) => k);
  add({ id: "contact", group: "Getting in touch", weight: 9, label: "Easy to contact you", status: ways.length >= 2 ? "pass" : ways.length === 1 ? "warn" : "fail",
    detail: ways.length ? `Found: ${ways.join(", ")}.` : "There's no email, phone, WhatsApp or form on this page.",
    fix: "Put one clear way to reach you on every page. In India a WhatsApp button usually beats a form." });
  add({ id: "analytics", group: "Getting in touch", weight: 5, label: "Measuring visitors", status: analytics ? "pass" : "warn",
    detail: analytics ? "An analytics tag was found." : "No analytics tag in the page itself. Some sites load it later through their own scripts, which this check can't see.",
    fix: "Add a privacy-friendly analytics tool and track enquiries as a goal." });

  const total = c.reduce((a, x) => a + x.weight, 0);
  const got = c.reduce((a, x) => a + (x.status === "pass" ? x.weight : x.status === "warn" ? x.weight / 2 : 0), 0);

  return {
    url: base.toString(),
    host: base.host.replace(/^www\./, ""),
    score: Math.round((got / total) * 100),
    ms: page.ms,
    readAs,
    partial: page.cut,
    snippet: { title: title || base.host, description: desc, url: base.toString() },
    share: { title: ogTitle || title || base.host, description: ogDesc || desc, image: ogOk ? ogImage : null },
    checks: c,
  };
}
