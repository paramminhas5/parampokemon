// The Cats Can Dance case study at /work/cats-can-dance.
// Every number has a source and a read date. Do not round up, do not add a claim without its proof. No em dashes.

// Google Search Console, catscandance.com, web search, all countries, clicks per day. Read 23 Dec 2026, 01:26 IST.
// 21 Sep to 20 Dec 2026, oldest first.
export const CLICKS: number[] = [
  0,1,0,1,0,0,1,0,2,0, // 21 to 30 Sep
  1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0, // Oct
  0,0,0,0,0,0,1,0,0,0,0,0,2,4,3,1,11,7,18,23,33,34,48,58,77,96,101,86,95,136, // Nov
  153,166,88,66,70,66,85,79,58,53,72,115,78,77,110,91,83,178,184,153, // 1 to 20 Dec
];
export const START = Date.UTC(2026, 8, 21);

export const MARKS: { day: string; t: string }[] = [
  { day: "2026-10-30", t: "First commit" },
  { day: "2026-12-02", t: "Yussef Dayes night" },
  { day: "2026-12-19", t: "184 clicks, best day" },
];

export type Serp = { q: string; img: string; w: number; h: number; line: string };
// Google India, signed in with personalised results switched off (pws=0), 23 Dec 2026, about 01:30 IST.
export const SERPS: Serp[] = [
  { q: "mrak bangalore", img: "/work/ccd-case/mrak.jpg", w: 720, h: 400, line: "Third link on the page, above Skillbox, which sells the tickets, and above BookMyShow." },
  { q: "adam trigger buen delhi", img: "/work/ccd-case/adam.jpg", w: 720, h: 672, line: "First on the page, and the link inside Google's own AI answer. The sellers, Mepass and Skillbox, come after." },
  { q: "yussef dayes mumbai", img: "/work/ccd-case/yussef.jpg", w: 720, h: 290, line: "First on the page, above the seller, three weeks after the show." },
  { q: "khxdeej booking", img: "/work/ccd-case/khxdeej.jpg", w: 720, h: 267, line: "First for booking the artist, above her own Instagram." },
];

// Ahrefs domain rating, free tool, read 23 Dec 2026.
export const DR = [
  { n: "BookMyShow", v: 82 },
  { n: "District", v: 78 },
  { n: "Skillbox", v: 69 },
  { n: "Cats Can Dance", v: 6, us: true },
];

export const STATS = [
  { n: "9x", l: "more clicks from Google in four weeks, 96 to 876 a week" },
  { n: "279K", l: "times shown on Google in three months" },
  { n: "695", l: "clicks from Google's AI answers" },
  { n: "1,841", l: "artist pages live" },
];

// Vercel Web Analytics, page views, 18 to 21 Dec 2026.
export const VIEWS = { all: 12785, india: 1926, china: 5317 };

export const MOVES: { h: string; p: string }[] = [
  { h: "Go where the ticket sellers don't", p: "Sellers have a page for the show. The after party, the artist and how to book them were mostly left alone. I started there, because a small site can win a search that nobody is looking after." },
  { h: "One page for one question", p: "People type a name and a city. Every show and every artist gets one page, and the date, venue, lineup and ticket link sit at the top of it. If a page only made sense for Google, I didn't build it." },
  { h: "Be early, and be right", p: "A new show is on the site within minutes of us publishing it. Every fact keeps its source, and a night needs an artist or promoter we trust behind it before we recommend it." },
  { h: "Write once for Google and for AI", p: "The same plain answer that ranks is the one AI assistants quote. Of the first 20 booking requests I could trace, 15 came from ChatGPT." },
  { h: "Don't break what works", p: "The titles and pages that rank are locked. Every change is checked against the live site before it goes out." },
];

export const LOG: { d: string; h: string; p: string; n?: string; img?: string; alt?: string }[] = [
  { d: "30 Oct", h: "I start again", p: "The earlier versions couldn't rank, because crawlers couldn't read the words on them. I rebuild the site on a plain stack that shows its words to everyone.", n: "0 clicks a day" },
  { d: "5 Nov", h: "The first booking request comes in", p: "It arrives through an artist page six days after the first commit.", n: "0 clicks a day" },
  { d: "19 Nov", h: "Google starts to trust it", p: "Search clicks reach double figures and stay there.", n: "18 clicks a day" },
  { d: "2 Dec", h: "Yussef Dayes plays Mumbai", p: "Google sends 166 clicks in one day, the most so far.", n: "166 clicks a day", img: "/work/ccd-case/yussef.jpg", alt: "Google India result for yussef dayes mumbai with Cats Can Dance first" },
  { d: "19 Dec", h: "The best day so far", p: "Cats Can Dance is shown 24,214 times on Google in one day.", n: "184 clicks a day" },
  { d: "20 Dec", h: "The Economic Times quotes us", p: "Satwik and I are quoted on Fred again..'s India tour and what it does for the artists who opened.", n: "153 clicks a day" },
  { d: "23 Dec", h: "Above Skillbox and BookMyShow", p: "I search for MRAK in Bangalore and we are above both of them.", img: "/work/ccd-case/mrak.jpg", alt: "Google India results for mrak bangalore: Cats Can Dance, then Skillbox, then BookMyShow" },
];
