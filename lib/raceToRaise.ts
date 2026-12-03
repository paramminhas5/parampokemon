// Race to Raise: Param's daily startup game. The game itself (data, scoring, pages) runs as an edge
// function on its own Supabase project and updates every day. This file serves it on paramminhas.com
// under /race-to-raise, adds the search basics (title, canonical, Open Graph, JSON-LD) and writes
// today's moves into the HTML so crawlers see real words before any script runs.

export const RTR_FN = "https://buiblytphkguhubgbjjv.supabase.co/functions/v1/mcp";
export const RTR_PATH = "/race-to-raise";
export const RTR_URL = `https://paramminhas.com${RTR_PATH}`;
export const RTR_TITLE = "Race to Raise: a daily league table of India's youngest startups";
export const RTR_DESC =
  "A free daily game that ranks India's newest startups by their chance of raising their next round, from public evidence: the Startup India register, company filings, websites and the news. Make five calls per league and see if you were right.";

// Daily data, so an hour of cache keeps the database load tiny and the page fresh.
const REVALIDATE = 3600;

type FeedEvent = {
  cin?: string;
  day?: string;
  url?: string | null;
  kind: string;
  name?: string;
  rank?: number;
  slug?: string;
  change?: number;
  detail?: string | null;
  league?: string;
};
type Leader = { name: string; league: string; prob: number };
type Race = { name: string; slug: string; league: string | null; racing: number; raised: number; status: string; description: string };
type Edition = { id: string; day: string; kind: string; title: string; dek: string };

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T | null> {
  try {
    const res = await fetch(`${RTR_FN}/rpc/${fn}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(args),
      next: { revalidate: REVALIDATE },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function rtrFetchText(path: string, revalidate = REVALIDATE) {
  const res = await fetch(RTR_FN + path, { next: { revalidate } });
  return { status: res.status, text: await res.text() };
}

// Same helpers the game uses, so the server copy reads exactly like the live page.
const KEEP = new Set(["AI", "IT", "IOT", "EV", "HR", "AR", "VR", "ML", "B2B", "D2C", "SAAS"]);
const pretty = (n: string) => {
  const bare = n.replace(/\b(PRIVATE LIMITED|PVT\.? LTD\.?|LIMITED|LTD)\b\.?/gi, "").trim();
  if (/[a-z]/.test(bare)) return bare;
  return bare
    .split(/\s+/)
    .map((w) => (KEEP.has(w.toUpperCase()) || (/\d/.test(w) && w.length <= 4) ? w.toUpperCase() : w.charAt(0) + w.slice(1).toLowerCase()))
    .join(" ");
};
const esc = (s: unknown) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
const raceTitle = (name: string) => (/^the /i.test(name) ? "the " + name.slice(4) : "the " + name);
const pct = (p: number | null | undefined) =>
  p == null ? "-" : p * 100 >= 10 ? (p * 100).toFixed(0) + "%" : p * 100 >= 1 ? (p * 100).toFixed(1) + "%" : (p * 100).toFixed(2) + "%";
const fmt = (d?: string) => (d ? new Date(d + "T00:00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }) : "");

function line(e: FeedEvent) {
  const n = e.name ? esc(pretty(e.name)) : "";
  const L = esc(raceTitle(e.league || ""));
  switch (e.kind) {
    case "promoted": return `<b>${n}</b> raised and was promoted out of ${L}${e.rank ? `, from ${e.rank}th place` : ""}.`;
    case "graduated": return `<b>${n}</b> raised a Series A and graduated from ${L}.`;
    case "entered": return `<b>${n}</b> entered ${L}.`;
    case "exited": return `<b>${n}</b> left ${L}. ${esc(e.detail || "")}.`;
    case "climbed": return `<b>${n}</b> climbed ${e.change} places to ${e.rank}.`;
    case "fell": return `<b>${n}</b> fell ${-(e.change ?? 0)} places to ${e.rank}.`;
    case "news": return `<b>${n}</b>: ${esc(e.detail)}`;
    default: return n;
  }
}

function todayHtml(feed: { events?: FeedEvent[]; leaders?: Leader[] } | null) {
  const ev = feed?.events ?? [];
  const leaders = feed?.leaders ?? [];
  if (!ev.length) return null;
  const groups: [string, FeedEvent[]][] = [
    ["Moved up", ev.filter((e) => e.kind === "promoted" || e.kind === "graduated").slice(0, 10)],
    ["Climbing", ev.filter((e) => e.kind === "climbed").slice(0, 10)],
    ["Falling", ev.filter((e) => e.kind === "fell").slice(0, 10)],
    ["From the field", ev.filter((e) => e.kind === "news").slice(0, 12)],
    ["New in the leagues", ev.filter((e) => e.kind === "entered").slice(0, 10)],
  ];
  const top =
    ev.find((e) => e.kind === "promoted" || e.kind === "graduated") || ev.find((e) => e.kind === "climbed") || ev.find((e) => e.kind === "entered");
  const lead = leaders.map((l) => `${esc(pretty(l.name))} leads ${esc(raceTitle(l.league))} at ${pct(l.prob)}`).join(". ");
  const head = top ? line(top).replace(/<\/?b>/g, "") : "The leagues open";
  const lede = `${lead ? lead + "." : ""} Every day we rank India's youngest companies by their chance of reaching the next round, and we check our own odds against what happens. Here is what moved.`;
  const body = groups
    .filter(([, list]) => list.length)
    .map(
      ([title, list]) =>
        `<section class="tsec"><h3 class="caps">${title}</h3><ul>${list
          .map((e) => `<li>${line(e)}<small>${fmt(e.day)}${e.slug && e.cin ? `, <a href="${RTR_PATH}/c/${esc(e.slug)}/${esc(e.cin)}">see the company</a>` : ""}</small></li>`)
          .join("")}</ul></section>`,
    )
    .join("");
  return { head, lede, body, leaders, top };
}

function jsonLd(races: Race[] | null, leaders: Leader[]) {
  const live = (races ?? []).filter((r) => r.league && r.status !== "finished");
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebApplication",
      "@id": `${RTR_URL}#app`,
      name: "Race to Raise",
      url: RTR_URL,
      description: RTR_DESC,
      applicationCategory: "GameApplication",
      operatingSystem: "Any (web browser)",
      inLanguage: "en-IN",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      author: { "@type": "Person", "@id": "https://paramminhas.com/#person", name: "Param Minhas", url: "https://paramminhas.com" },
      publisher: { "@type": "Person", name: "Param Minhas", url: "https://paramminhas.com" },
    },
    {
      "@type": "Dataset",
      "@id": `${RTR_URL}#data`,
      name: "Race to Raise league tables",
      description:
        "Daily rankings of young Indian startups by their chance of raising their next round, built from the Startup India register, company registrations, company websites and the news. A ranking, not a forecast and not investment advice.",
      url: RTR_URL,
      creator: { "@type": "Person", name: "Param Minhas", url: "https://paramminhas.com" },
      isAccessibleForFree: true,
      spatialCoverage: "India",
      dateModified: new Date().toISOString().slice(0, 10),
      variableMeasured: live.map((r) => `${r.name}: ${r.racing} companies racing`),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Param Minhas", item: "https://paramminhas.com" },
        { "@type": "ListItem", position: 2, name: "Race to Raise", item: RTR_URL },
      ],
    },
  ];
  if (leaders.length) {
    graph.push({
      "@type": "ItemList",
      name: "League leaders today",
      itemListElement: leaders.map((l, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: `${pretty(l.name)} leads ${l.league} at ${pct(l.prob)}`,
      })),
    });
  }
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

function headTags(extraDesc: string, ld: string) {
  const d = esc(extraDesc);
  return [
    `<link rel="canonical" href="${RTR_URL}">`,
    `<meta name="robots" content="index, follow, max-image-preview:large">`,
    `<meta name="author" content="Param Minhas">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Param Minhas">`,
    `<meta property="og:title" content="${esc(RTR_TITLE)}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:url" content="${RTR_URL}">`,
    `<meta property="og:image" content="https://paramminhas.com/race-to-raise/og.png">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${esc(RTR_TITLE)}">`,
    `<meta name="twitter:description" content="${d}">`,
    `<meta name="twitter:image" content="https://paramminhas.com/race-to-raise/og.png">`,
    `<link rel="alternate" type="application/rss+xml" title="Race to Raise" href="${RTR_URL}/feed.xml">`,
    `<script type="application/ld+json">${ld}</script>`,
  ].join("\n");
}

// The game is written to live at a site root. These swaps move its own links under /race-to-raise.
export function rebase(html: string) {
  return html
    .replace(/fetch\('\/rulebook\.md'\)/g, `fetch('${RTR_PATH}/rulebook.md')`)
    .replace(/href="\/feed\.xml"/g, `href="${RTR_PATH}/feed.xml"`)
    .replace(/\$\{location\.origin\}\/\?league=/g, `\${location.origin}${RTR_PATH}?league=`)
    .replace(/\$\{location\.origin\}\/c\//g, `\${location.origin}${RTR_PATH}/c/`);
}

const FOOTER_NOTE = ` Made by <a href="https://paramminhas.com/">Param Minhas</a>.`;

export async function buildIndex() {
  const [page, feed, races, editions] = await Promise.all([
    rtrFetchText("/site/page", 600),
    rpc<{ events?: FeedEvent[]; leaders?: Leader[] }>("api_feed"),
    rpc<Race[]>("api_races"),
    rpc<Edition[]>("api_editions"),
  ]);
  if (page.status !== 200) return { status: page.status, html: page.text };
  let html = rebase(page.text);
  const today = todayHtml(feed);
  const leaders = today?.leaders ?? [];
  const desc = leaders.length
    ? `${RTR_DESC} Today: ${leaders.map((l) => `${pretty(l.name)} leads ${l.league}`).join(", ")}.`
    : RTR_DESC;

  html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(RTR_TITLE)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`);
  html = html.replace("</head>", `${headTags(desc, jsonLd(races, leaders))}\n</head>`);

  if (today) {
    html = html
      .replace('<h2 class="todayh" id="todayHead">Loading the edition.</h2>', `<h2 class="todayh" id="todayHead">${today.head}</h2>`)
      .replace('<p class="lede" id="todayLede"></p>', `<p class="lede" id="todayLede">${today.lede}</p>`)
      .replace('<div id="todayBody"></div>', `<div id="todayBody">${today.body}</div>`);
  }
  if (editions?.length) {
    const list = editions
      .slice(0, 6)
      .map((e) => `<li><a href="#edition/${esc(e.id)}">${esc(e.title)}</a><small>${e.kind === "weekly" ? "Weekly edition" : "Relegation Day"}, ${fmt(e.day)}</small></li>`)
      .join("");
    html = html.replace(/(<ol[^>]*id="editions"[^>]*>)(<\/ol>)/, `$1${list}$2`).replace(/(<ul[^>]*id="editions"[^>]*>)(<\/ul>)/, `$1${list}$2`);
  }
  html = html.replace(/(The meter is a ranking, not a forecast and not investment advice\.)/, `$1${FOOTER_NOTE}`);
  return { status: 200, html };
}

export function htmlResponse(html: string, status = 200, maxAge = REVALIDATE) {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": `public, s-maxage=${maxAge}, stale-while-revalidate=86400`,
    },
  });
}
