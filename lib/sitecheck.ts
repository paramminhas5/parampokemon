// Free brand and site check behind /work/check. Rule-based only: fetch one page and its
// robots.txt and sitemap, read the HTML, score what a customer and Google see first.
import { lookup } from "node:dns/promises";
import net from "node:net";
import tls from "node:tls";

export type Status = "pass" | "warn" | "fail";
export type Check = { id: string; group: Group; label: string; status: Status; detail: string; fix?: string; weight: number };
export type Group = "First look" | "Google" | "AI answers" | "Sharing" | "Getting in touch" | "Trust";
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
  trust: { since: string | null; domainExpires: string | null; certExpires: string | null; mail: Mail };
  suggest: { title: string; description: string; tags: string } | null;
  // What an AI assistant gets from the page: the plain words, and whether its crawler is let in.
  ai: { words: number; excerpt: string; bots: { name: string; allowed: boolean | null }[]; llms: boolean };
  brand: { wikidata: { id: string; label: string } | null; profiles: string[] };
  pages: { path: string; status: number | null; title: string; desc: boolean; noindex: boolean }[];
  rank?: { sites: number; betterThan: number | null } | null;
};
export type Mail = { spf: boolean; dmarc: string | null; mx: boolean; dkim: string[]; provider: string | null; spfInclude: string | null };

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


// ---------- Trust: email, domain and certificate, from public records ----------

// DNS over HTTPS through Google's public resolver, so it works the same on any host.
async function dnsTxt(name: string, type: "TXT" | "MX") {
  try {
    const r = await fetch(`https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`, { signal: AbortSignal.timeout(4000) });
    const j = (await r.json()) as { Answer?: { data: string }[] };
    return (j.Answer || []).map((a) => a.data.replace(/^"|"$/g, "").replace(/" "/g, ""));
  } catch {
    return [];
  }
}

// DKIM keys sit under a selector name that the mail service picks. These cover Google, Microsoft,
// Zoho, Resend, Mailchimp, Amazon SES style setups and the usual defaults.
const DKIM_SEL = ["google", "selector1", "selector2", "default", "resend", "k1", "k2", "s1", "s2", "zoho", "mail", "dkim", "smtp", "sig1", "zmail"];
async function mailTrust(domain: string): Promise<Mail> {
  const [txt, dmarc, mx, ...keys] = await Promise.all([
    dnsTxt(domain, "TXT"),
    dnsTxt("_dmarc." + domain, "TXT"),
    dnsTxt(domain, "MX"),
    ...DKIM_SEL.map((sel) => dnsTxt(`${sel}._domainkey.${domain}`, "TXT")),
  ]);
  const d = dmarc.find((t) => /^v=DMARC1/i.test(t)) || null;
  const mxs = mx.join(" ").toLowerCase();
  const provider = /google\.com|googlemail/.test(mxs) ? "Google Workspace" : /outlook\.com/.test(mxs) ? "Microsoft 365" : /zoho\./.test(mxs) ? "Zoho Mail" : /secureserver\.net/.test(mxs) ? "GoDaddy email" : null;
  const spfInclude = provider === "Google Workspace" ? "include:_spf.google.com" : provider === "Microsoft 365" ? "include:spf.protection.outlook.com" : provider === "Zoho Mail" ? (/zoho\.in/.test(mxs) ? "include:zoho.in" : "include:zoho.com") : provider === "GoDaddy email" ? "include:secureserver.net" : null;
  return {
    spf: txt.some((t) => /^v=spf1/i.test(t)),
    dmarc: d ? (d.match(/;\s*p=(\w+)/i)?.[1] || "none").toLowerCase() : null,
    mx: mx.length > 0,
    dkim: DKIM_SEL.filter((_, i) => keys[i].some((t) => /(^|;)\s*p=[A-Za-z0-9+/]{20}/.test(t))),
    provider,
    spfInclude,
  };
}

// ---------- AI answers: crawler access, brand facts ----------

// The crawlers that fetch pages for answers (not for training). Google's AI Overviews and Copilot read through the normal search crawlers.
const ANSWER_BOTS: [string, string][] = [["ChatGPT", "oai-searchbot"], ["Perplexity", "perplexitybot"], ["Google AI Overviews", "googlebot"], ["Copilot", "bingbot"]];
function botAllowed(robots: string | null, agent: string): boolean | null {
  if (robots === null) return null;
  const groups: { agents: string[]; dis: string[]; allow: string[] }[] = [];
  let cur: { agents: string[]; dis: string[]; allow: string[] } | null = null;
  let lastWasAgent = false;
  for (const lineRaw of robots.split(/\r?\n/)) {
    const line = lineRaw.replace(/#.*/, "").trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const k = m[1].toLowerCase();
    const v = m[2].trim();
    if (k === "user-agent") {
      if (!cur || !lastWasAgent) groups.push((cur = { agents: [], dis: [], allow: [] }));
      cur.agents.push(v.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (!cur) continue;
      if (k === "disallow") cur.dis.push(v);
      if (k === "allow") cur.allow.push(v);
    }
  }
  const own = groups.filter((g) => g.agents.some((a) => a !== "*" && agent.startsWith(a)));
  const use = own.length ? own : groups.filter((g) => g.agents.includes("*"));
  return !use.some((g) => g.dis.some((d) => d === "/" || d === "/*") && !g.allow.some((a) => a === "/" || a === "/*"));
}

// Does Wikidata, the open database Google and AI assistants draw on, list this site as someone's official website?
async function wikidataFor(name: string, root: string) {
  const ua = { "User-Agent": "ParamSiteCheck/1.0 (https://paramminhas.com/work/check)" };
  try {
    const s = (await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=en&limit=7&format=json`, { headers: ua, signal: AbortSignal.timeout(3500) })).json()) as { search?: { id: string; label: string }[] };
    const ids = (s.search || []).map((x) => x.id);
    if (!ids.length) return null;
    const e = (await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.join("|")}&props=claims|labels&languages=en&format=json`, { headers: ua, signal: AbortSignal.timeout(3500) })).json()) as {
      entities?: Record<string, { labels?: { en?: { value: string } }; claims?: { P856?: { mainsnak?: { datavalue?: { value?: string } } }[] } }>;
    };
    for (const id of ids) {
      const ent = e.entities?.[id];
      const sites = (ent?.claims?.P856 || []).map((c) => String(c.mainsnak?.datavalue?.value || ""));
      if (sites.some((u) => { try { return rootDomain(new URL(u).hostname) === root; } catch { return false; } })) return { id, label: ent?.labels?.en?.value || name };
    }
    return null;
  } catch {
    return undefined; // couldn't ask
  }
}

const PROFILES: [string, RegExp][] = [
  ["Instagram", /instagram\.com\/[A-Za-z0-9_.]+/i],
  ["LinkedIn", /linkedin\.com\/(company|in|school)\/[^"'\s/]+/i],
  ["X", /(twitter|x)\.com\/[A-Za-z0-9_]+/i],
  ["YouTube", /youtube\.com\/(@|channel\/|c\/|user\/)[^"'\s/]+/i],
  ["Facebook", /facebook\.com\/[A-Za-z0-9.]+/i],
  ["Spotify", /open\.spotify\.com\/(artist|user|show)\//i],
  ["Wikipedia", /wikipedia\.org\/wiki\//i],
  ["Crunchbase", /crunchbase\.com\/(organization|person)\//i],
];

// Registry dates through RDAP. The IANA list says which registry serves each ending (.com, .in, .co ...).
let rdapMap: Record<string, string> | null = null;
async function domainDates(domain: string) {
  try {
    if (!rdapMap) {
      const j = (await (await fetch("https://data.iana.org/rdap/dns.json", { signal: AbortSignal.timeout(4000) })).json()) as { services: [string[], string[]][] };
      rdapMap = {};
      for (const [tlds, urls] of j.services) for (const t of tlds) rdapMap[t] = urls[0];
    }
    const tld = domain.split(".").pop() || "";
    const base = rdapMap[tld];
    if (!base) return { since: null, expires: null };
    const r = await fetch(`${base.replace(/\/$/, "")}/domain/${domain}`, { headers: { Accept: "application/rdap+json" }, signal: AbortSignal.timeout(5000) });
    const j = (await r.json()) as { events?: { eventAction: string; eventDate: string }[] };
    const ev = (a: string) => j.events?.find((e) => e.eventAction === a)?.eventDate?.slice(0, 10) || null;
    return { since: ev("registration"), expires: ev("expiration") };
  } catch {
    return { since: null, expires: null };
  }
}

function certExpiry(host: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      const sock = tls.connect({ host, port: 443, servername: host, timeout: 4000 }, () => {
        const v = sock.getPeerCertificate()?.valid_to;
        sock.end();
        resolve(v ? new Date(v).toISOString().slice(0, 10) : null);
      });
      sock.on("error", () => resolve(null));
      sock.on("timeout", () => { sock.destroy(); resolve(null); });
    } catch {
      resolve(null);
    }
  });
}

// The registrable domain: last two labels, or three for endings like co.in and co.uk.
function rootDomain(host: string) {
  const parts = host.replace(/^www\./, "").split(".");
  const two = parts.slice(-2).join(".");
  return /^(co|com|net|org|gov|ac|edu)\.[a-z]{2}$/.test(two) && parts.length > 2 ? parts.slice(-3).join(".") : two;
}

const daysTo = (d: string | null) => (d ? Math.round((Date.parse(d) - Date.now()) / 86_400_000) : null);

// ---------- Written fixes: a title, description and share tags drawn from the page's own words ----------
const LOOSE = /\s+(a|an|the|and|or|of|for|to|with|in|on|at|by|from|your|our|its|is|are|which|that|who|&)$/i;
function clip(t: string, max: number) {
  t = t.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max + 1);
  const sentence = cut.lastIndexOf(". ");
  if (sentence > max * 0.5) return cut.slice(0, sentence + 1);
  const comma = Math.max(cut.lastIndexOf(", "), cut.lastIndexOf(" | "), cut.lastIndexOf(" - "), cut.lastIndexOf(": "));
  let out = comma > max * 0.55 ? cut.slice(0, comma) : cut.slice(0, cut.lastIndexOf(" ") > 0 ? cut.lastIndexOf(" ") : max);
  for (let i = 0; i < 3 && LOOSE.test(out); i++) out = out.replace(LOOSE, "");
  return out.replace(/[,.;:\s|-]+$/, "");
}
const escAttr = (t: string) => t.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// The page as plain text, the way a crawler that doesn't run JavaScript gets it. Menus and footers are left out.
function plainText(html: string, fromHeadline = false) {
  const h1 = html.search(/<h1\b/i);
  const body = (fromHeadline && h1 > 0 ? html.slice(h1) : null) || html.match(/<main\b[\s\S]*<\/main>/i)?.[0] || html.replace(/<head\b[\s\S]*?<\/head>|<header\b[\s\S]*?<\/header>|<nav\b[\s\S]*?<\/nav>|<footer\b[\s\S]*?<\/footer>/gi, " ");
  return decode(body.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>|<svg[\s\S]*?<\/svg>|<template[\s\S]*?<\/template>/gi, " ").replace(/<[^>]+>/g, " "));
}

// Up to five pages from the menu, so one good home page can't hide a broken site.
function menuLinks(html: string, base: URL) {
  const zone = (html.match(/<header\b[\s\S]*?<\/header>|<nav\b[\s\S]*?<\/nav>/gi) || []).join(" ");
  const pick = (src: string) => {
    const out: string[] = [];
    for (const t of tags(src, "a")) {
      const h = attr(t, "href");
      if (!h || /^(#|mailto:|tel:|javascript:)/i.test(h)) continue;
      let u: URL;
      try { u = new URL(h, base); } catch { continue; }
      if (u.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "")) continue;
      if (/\.(pdf|jpe?g|png|gif|webp|svg|zip|mp4|xml)$/i.test(u.pathname)) continue;
      const path = u.pathname.replace(/\/$/, "") || "/";
      if (path === (base.pathname.replace(/\/$/, "") || "/")) continue;
      if (!out.includes(path)) out.push(path);
    }
    return out;
  };
  const list = pick(zone);
  for (const x of pick(html)) if (list.length < 5 && !list.includes(x)) list.push(x);
  return list.slice(0, 5);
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
  const root = rootDomain(base.hostname);
  const ogSite = meta(head, "og:site_name");
  const titleBrand = title.split(/\s[-|·–:]\s/).pop()?.trim() || "";
  const siteName = (ogSite && ogSite.length <= 24 ? ogSite : null) || (titleBrand && titleBrand !== title && titleBrand.length <= 24 ? titleBrand : null) || base.hostname.replace(/^www\./, "").split(".")[0].replace(/^./, (x) => x.toUpperCase());
  const ua = readAs === "browser" ? BROWSER_UA : UA;
  const pagePaths = menuLinks(html, base);
  const [robotsRes, sitemapRes, ogOk, mail, dates, cert, llmsRes, wd, pages] = await Promise.all([
    exists(origin + "/robots.txt"),
    exists(origin + "/sitemap.xml"),
    ogImage && /^https?:/.test(ogImage) ? imageOk(ogImage) : Promise.resolve(false),
    mailTrust(root),
    domainDates(root),
    base.protocol === "https:" ? certExpiry(base.hostname) : Promise.resolve(null),
    exists(origin + "/llms.txt"),
    wikidataFor(siteName, root),
    Promise.all(
      pagePaths.map(async (path) => {
        try {
          const r = await get(origin + path, 5000, ua);
          if (looksBlocked(r.status, r.body)) return { path, status: null, title: "", desc: false, noindex: false };
          const h = r.body.slice(0, Math.max(r.body.search(/<\/head>/i), 0) || 600_000);
          return {
            path,
            status: r.status,
            title: decode(h.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""),
            desc: !!meta(h, "description"),
            noindex: /noindex/i.test((meta(h, "robots") || "") + " " + (r.headers.get("x-robots-tag") || "")),
          };
        } catch {
          return { path, status: 0, title: "", desc: false, noindex: false };
        }
      }),
    ),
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

  const text = plainText(html);
  const words = text ? text.split(/\s+/).length : 0;
  const robotsBody = robots ? robots.body : robotsRes === "walled" ? null : "";
  const bots = ANSWER_BOTS.map(([name, agent]) => ({ name, allowed: botAllowed(robotsBody, agent) }));
  const shut = bots.filter((b) => b.allowed === false).map((b) => b.name);
  add({ id: "aibots", group: "AI answers", weight: robotsBody === null ? 0 : 7, label: "AI assistants can read you",
    status: robotsBody === null ? "warn" : !shut.length ? "pass" : shut.includes("ChatGPT") || shut.includes("Google AI Overviews") ? "fail" : "warn",
    detail: robotsBody === null ? "The site turned our checker away from robots.txt, so we can't tell. Not counted in the score."
      : shut.length ? `Your robots.txt shuts out ${shut.join(", ")}, so they can't quote or recommend you.` : "ChatGPT, Perplexity, Google's AI Overviews and Copilot are all allowed in.",
    fix: "Remove the Disallow lines for the answer crawlers (OAI-SearchBot, PerplexityBot) in robots.txt. You can still block training crawlers like GPTBot." });
  add({ id: "aitext", group: "AI answers", weight: 5, label: "Enough words to quote", status: words >= 250 ? "pass" : words >= 80 ? "warn" : "fail",
    detail: `An AI assistant reads ${words.toLocaleString("en-IN")} words on this page.${words < 250 ? " That's too little to say who you are, what you do and where." : ""}`,
    fix: "Write a plain paragraph that says who you are, what you offer, for whom and where, in the HTML itself." });
  const llms = !!(llmsRes && llmsRes !== "walled" && !/^\s*</.test(llmsRes.body) && llmsRes.body.trim().length > 20);
  add({ id: "llms", group: "AI answers", weight: 1, label: "A summary file for AI (llms.txt)", status: llms ? "pass" : "warn",
    detail: llms ? "Found llms.txt, a plain summary of the site for AI tools." : "No llms.txt. It's new and optional, but cheap: a short plain summary of who you are and your key pages.",
    fix: "Add /llms.txt with your name, one paragraph on what you do, and links to your main pages." });
  const ldText = ld.join(" ");
  const sameAs = Array.from(ldText.matchAll(/"sameAs"\s*:\s*(\[[^\]]*\]|"[^"]*")/g)).map((m) => m[1]).join(" ");
  const profileSrc = sameAs + " " + (html.match(/href\s*=\s*["'][^"']+["']/gi) || []).join(" ");
  const profiles = PROFILES.filter(([, re]) => re.test(profileSrc)).map(([n]) => n);
  const wdKnown = wd !== undefined;
  add({ id: "brand", group: "AI answers", weight: 5, label: "Known as a brand",
    status: wd && profiles.length >= 2 ? "pass" : wd || profiles.length >= 2 ? "warn" : "fail",
    detail: `${wd ? `Wikidata lists ${wd.label} with this site as its official website (${wd.id}).` : wdKnown ? "Wikidata has no entry that names this site as its official website." : "Wikidata didn't answer, so we couldn't check it."} ${profiles.length ? `The page links ${profiles.length} profile${profiles.length > 1 ? "s" : ""}: ${profiles.join(", ")}.` : "The page links no social profiles."}`,
    fix: "Link your real profiles from the site (and in Organization JSON-LD as sameAs), and add a Wikidata entry with your official website. That's how Google and AI tools connect you to one brand." });

  const homeTitle = title.trim().toLowerCase();
  const seen = pages.filter((p) => p.status !== null);
  const broken = seen.filter((p) => !p.status || p.status >= 400);
  const ok = seen.filter((p) => p.status && p.status < 400);
  const key = (t: string) => t.trim().toLowerCase();
  const count = (t: string) => ok.filter((p) => key(p.title) === t).length + (homeTitle === t ? 1 : 0);
  const dup = ok.filter((p) => p.title && count(key(p.title)) > 1);
  const noTitle = seen.filter((p) => p.status && p.status < 400 && !p.title);
  add({ id: "pages", group: "Google", weight: seen.length ? 5 : 0, label: "Your other pages hold up",
    status: !seen.length ? "warn" : broken.length ? "fail" : dup.length || noTitle.length ? "warn" : "pass",
    detail: !seen.length ? "We found no other pages linked from the menu." : broken.length
      ? `${broken.length} of ${seen.length} pages in your menu don't open: ${broken.map((p) => p.path).join(", ")}.`
      : dup.length || noTitle.length ? `${dup.length + noTitle.length} of ${seen.length} menu pages share a title with another page or have none, so Google can't tell them apart.`
      : `${seen.length} pages from your menu open and each has its own title.`,
    fix: "Fix or remove broken menu links, and give every page its own title that says what's on it." });

  // Gmail and Outlook look for three things: SPF (who may send for you), DKIM (a signature on each email) and DMARC (what to do with fakes).
  const signed = mail.spf || mail.dkim.length > 0;
  const mailFull = mail.spf && mail.dkim.length > 0 && !!mail.dmarc && mail.dmarc !== "none";
  const missing = [!mail.spf && "SPF", !mail.dkim.length && "DKIM", !mail.dmarc && "DMARC"].filter(Boolean) as string[];
  const mailFix = [
    !mail.spf && `Add a TXT record on ${root}: v=spf1 ${mail.spfInclude || "include:<your email provider>"} ~all`,
    !mail.dkim.length && `Turn on DKIM in ${mail.provider || "your email provider"}'s admin and add the record it gives you.`,
    (!mail.dmarc || mail.dmarc === "none") && `${mail.dmarc ? "Change" : "Add"} the TXT record on _dmarc.${root} to: v=DMARC1; p=quarantine`,
  ].filter(Boolean).join(" ");
  add({ id: "mail", group: "Trust", weight: 6, label: "Your emails reach the inbox",
    status: !mail.mx ? "warn" : mailFull ? "pass" : signed ? "warn" : "fail",
    detail: !mail.mx
      ? `${root} doesn't receive email, so customers can't write to an address on your own domain.`
      : `${mail.provider ? `Email runs on ${mail.provider}. ` : ""}SPF ${mail.spf ? "set" : "missing"}, DKIM ${mail.dkim.length ? "set" : "not found"}, DMARC ${mail.dmarc ? `set to "${mail.dmarc}"` : "missing"}.${mailFull ? " All three checks Gmail and Outlook look for are in place." : missing.length ? ` Without ${missing.join(" and ")}, your quotes and invoices are more likely to land in spam.` : " DMARC on \"none\" means nothing stops someone sending fake email in your name."}`,
    fix: mailFix || "Nothing to fix." });
  const dDays = daysTo(dates.expires);
  add({ id: "domain", group: "Trust", weight: dDays === null ? 0 : 4, label: "Domain safe from expiring",
    status: dDays === null ? "warn" : dDays > 60 ? "pass" : dDays > 21 ? "warn" : "fail",
    detail: dDays === null ? "The registry didn't share its dates for this domain." : `Renews by ${dates.expires} (${dDays} days).${dates.since ? ` Registered ${dates.since.slice(0, 4)}.` : ""}`,
    fix: "Turn on auto-renew with your registrar. An expired domain takes the site and email down together." });
  const cDays = daysTo(cert);
  add({ id: "cert", group: "Trust", weight: cDays === null ? 0 : 3, label: "Security certificate current",
    status: cDays === null ? "warn" : cDays > 14 ? "pass" : cDays > 0 ? "warn" : "fail",
    detail: cDays === null ? "We couldn't read the certificate." : `Valid until ${cert} (${cDays} days).`,
    fix: "Use auto-renewing certificates (most hosts do this). An expired one shows a full-screen warning." });

  // Written fixes, only where Google or sharing need them.
  const h1Text = decode((html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || "").replace(/<[^>]+>/g, " "));
  const paras = (html.match(/<p\b[^>]*>([\s\S]*?)<\/p>/gi) || [])
    .map((p) => decode(p.replace(/<[^>]+>/g, " ")))
    .filter((p) => p.length > 60 && !/cookie|copyright|©|all rights/i.test(p));
  const needs = c.some((x) => ["title", "desc", "og"].includes(x.id) && x.status !== "pass");
  let suggest: Report["suggest"] = null;
  if (needs) {
    const room = 60 - siteName.length - 3;
    const lead = title && title.length >= 15 && title.length <= 65 ? title : clip(title && title.length >= 15 ? title : h1Text || ogTitle || siteName, room);
    const sTitle = lead.toLowerCase().includes(siteName.toLowerCase()) ? clip(lead, 60) : `${lead} | ${siteName}`;
    const srcDesc = desc && desc.length >= 70 ? desc : ogDesc && ogDesc.length >= 70 ? ogDesc : paras[0] || desc || "";
    const sDesc = clip(srcDesc, 155);
    const img = ogOk && ogImage ? ogImage : `${origin}/share.jpg`;
    const tags = [
      `<title>${escAttr(sTitle)}</title>`,
      `<meta name="description" content="${escAttr(sDesc)}">`,
      `<meta property="og:title" content="${escAttr(sTitle)}">`,
      `<meta property="og:description" content="${escAttr(sDesc)}">`,
      `<meta property="og:image" content="${escAttr(img)}">${ogOk ? "" : "  <!-- make a 1200x630 picture and put it here -->"}`,
      `<meta name="twitter:card" content="summary_large_image">`,
    ].join("\n");
    if (sTitle && sDesc) suggest = { title: sTitle, description: sDesc, tags };
  }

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
    trust: { since: dates.since, domainExpires: dates.expires, certExpires: cert, mail },
    suggest,
    ai: { words, excerpt: clip(plainText(html, true), 520), bots, llms },
    brand: { wikidata: wd || null, profiles },
    pages,
  };
}
