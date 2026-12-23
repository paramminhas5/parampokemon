// The Cats Can Dance case study at /work/cats-can-dance.
// Every number has a source and a read date. Do not round up, do not add a claim without its proof. No em dashes.

// Google Search Console, catscandance.com, web search, all countries, clicks per day. Read 23 Dec 2026, 06:47 IST.
// 22 Sep to 21 Dec 2026, oldest first. Total 2,995.
export const CLICKS: number[] = [
  1,0,1,0,0,1,0,2,0, // 22 to 30 Sep
  1,1,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0, // Oct
  0,0,0,0,0,0,1,0,0,0,0,0,2,4,3,1,11,7,18,23,33,34,48,58,77,96,101,86,95,136, // Nov
  153,166,88,66,70,66,85,79,58,53,72,115,78,77,110,91,83,178,184,153,126, // 1 to 21 Dec
];
export const START = Date.UTC(2026, 8, 22);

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
  { q: "khxdeej booking", img: "/work/ccd-case/khxdeej.jpg", w: 720, h: 267, line: "First for booking the artist, above her own Instagram, then Resident Advisor and Skillbox. Google's AI answer sends people to our page too." },
  // Read 23 Dec 2026, 06:52 IST.
  { q: "yanamaste india tour", img: "/work/ccd-case/yanamaste.jpg", w: 720, h: 424, line: "Second, one place above Bandsintown." },
];

// Sites found below us on the live searches above. Rating: Ahrefs domain rating, free tool, read 23 Dec 2026.
// District (78) is left out because no search was found with us above it.
export const ABOVE: { n: string; v: number; on?: string }[] = [
  { n: "Bandsintown", v: 91, on: "yanamaste india tour" },
  { n: "Resident Advisor", v: 87, on: "khxdeej booking" },
  { n: "BookMyShow", v: 82, on: "mrak bangalore" },
  { n: "Skillbox", v: 69, on: "mrak bangalore, adam trigger buen delhi, khxdeej booking" },
  { n: "Cats Can Dance", v: 6 },
];

// Google Search Console, 15 to 21 Nov against 15 to 21 Dec 2026. Read 23 Dec 2026, 06:50 IST.
// "First page" is searches with an average position of 10.4 or better. Google lists 1,000 searches at most, and
// December hit that limit, so 728 is a floor.
export const MONTH: { l: string; a: string; b: string; w: number }[] = [
  { l: "Clicks from Google in the week", a: "96", b: "925", w: 96 / 925 },
  { l: "Times we were shown", a: "6,910", b: "99,873", w: 6910 / 99873 },
  { l: "Pages that brought someone in", a: "54", b: "342", w: 54 / 342 },
  { l: "Searches where we averaged the first page", a: "409", b: "728+", w: 409 / 728 },
];

export const STATS = [
  { n: "9x", l: "more clicks from Google in a month, 96 to 925 a week" },
  { n: "728+", l: "searches where we averaged the first page in one week" },
  { n: "735", l: "clicks from Google's AI answers" },
  { n: "1,865", l: "artist pages live" },
];

// Vercel Web Analytics, page views, 18 to 22 Dec 2026 (UTC days).
export const VIEWS = { all: 24907, india: 2595, china: 14618 };

export const MOVES: { h: string; p: string }[] = [
  { h: "Go where the ticket sellers don't", p: "Sellers have a page for the show. The after party, the artist and how to book them were mostly left alone. I started there, because a small site can win a search that nobody is looking after." },
  { h: "One page for one question", p: "People type a name and a city. Every show and every artist gets one page, and the date, venue, lineup and ticket link sit at the top of it. If a page only made sense for Google, I didn't build it." },
  { h: "Be early, and be right", p: "A new show is on the site within minutes of us publishing it. Every fact keeps its source, and a night needs an artist or promoter we trust behind it before we recommend it." },
  { h: "Write once for Google and for AI", p: "The same plain answer that ranks is the one AI assistants quote. Of the first 20 booking requests I could trace, 15 came from ChatGPT." },
  { h: "Don't break what works", p: "The titles and pages that rank are locked. Every change is checked against the live site before it goes out." },
];

export const LOG: { d: string; h: string; p: string; n?: string }[] = [
  { d: "30 Oct", h: "I start again", p: "The earlier versions couldn't rank, because crawlers couldn't read the words on them. I rebuild the site on a plain stack that shows its words to everyone.", n: "0 clicks" },
  { d: "5 Nov", h: "The first booking request comes in", p: "It arrives through an artist page six days after the first commit.", n: "0 clicks" },
  { d: "17 Nov", h: "The first day in double figures", p: "Eleven people find us on Google in one day.", n: "11 clicks" },
  { d: "1 Dec", h: "Two weeks later, 14 times as many", p: "People are searching for Yussef Dayes in Mumbai, and that week we average between first and second for his show.", n: "153 clicks" },
  { d: "19 Dec", h: "The best day so far", p: "Google shows us 24,214 times in one day.", n: "184 clicks" },
  { d: "20 Dec", h: "The Economic Times quotes us", p: "Satwik and I are quoted on Fred again..'s India tour and what it does for the artists who opened.", n: "153 clicks" },
  { d: "23 Dec", h: "Cats Can Dance works inside AI assistants", p: "You can ask for a night or an artist in the chat and send a booking request from there. I built that too." },
];

export const PARTS = ["The idea", "Brand and design", "The code", "Artist and event data", "Search", "Writing and marketing", "Booking and tickets", "The AI assistant app"];

// What it solves. Every line was checked against the live page it links to on 23 Dec 2026, 07:25 IST. Screens are from the same visit.
export const SOLVES: { img: string; alt: string; h: string; p: string; href: string; l: string }[] = [
  { img: "artist", alt: "Kohra's page on Cats Can Dance, with a mix to play, the next show and a booking button", h: "An artist's music, shows and booking were in different places", p: "Every artist gets one page with all three. It fills itself in from the artist's own links, and every fact on it keeps its source.", href: "https://catscandance.com/artists", l: "Artists" },
  { img: "afters", alt: "Four after parties listed under HUGEL's Delhi show, by time", h: "After parties are announced late and scattered", p: "Most go up in the last three days before a show. We list them under the show they belong to, and email you when a new one appears.", href: "https://catscandance.com/afters", l: "Afters" },
  { img: "ai", alt: "Cats Can Dance answering a question about Bangalore inside an AI chat, with posters and ticket buttons", h: "Finding a night or an artist meant a lot of searching", p: "Ask in ChatGPT or another AI app and the answer comes from us, with ticket links. You can send a booking request from the same chat.", href: "https://catscandance.com/ai", l: "In AI apps" },
  { img: "rewards", alt: "The points card, where a ticket from any seller earns 100 points", h: "Going out every week earned you nothing", p: "Add a ticket from any seller and it earns points. After four nights the fifth is on us, at one of our own.", href: "https://catscandance.com/rewards", l: "Points" },
  { img: "school", alt: "Screens from CCD School, with lessons and drum pads", h: "Learning to DJ usually starts with buying gear", p: "CCD School is a free course that runs in the browser, with two decks and a mixer you can play on a laptop or a phone.", href: "https://catscandance.com/school", l: "School" },
  { img: "data", alt: "A chart shaped like a record, showing which cities South Asian artists live in", h: "The scene was hard to look up in numbers", p: "We counted 14,438 listed gigs since 2023: when each city goes out, what a ticket costs and who gets booked. Anyone can use it.", href: "https://catscandance.com/data", l: "The data" },
];

// Work in progress on 23 Dec 2026. Speed: nights put up 12 to 21 Dec. Sri Lanka: count on its page.
export const NOW: { h: string; p: string }[] = [
  { h: "Getting nights up faster", p: "Between 12 and 21 December, 45% of the nights we put up were live within an hour of being public. I want that at 80%." },
  { h: "Selling the ticket ourselves", p: "Tickets, and money for the bar added to them, are being tested on a private night before this opens to everyone." },
  { h: "An Android app", p: "It is built and being tested on phones now. It goes to Google Play when it's good enough." },
  { h: "Sri Lanka", p: "Its page went up on 23 December with 20 nights coming up." },
];
