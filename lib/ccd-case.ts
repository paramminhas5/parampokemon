// The Cats Can Dance case study at /work/cats-can-dance.
// Every number has a source and a read date. Do not round up, do not add a claim without its proof. No em dashes.

export type Serp = { q: string; img: string; w: number; h: number; line: string };
// Google India, signed in with personalised results switched off (pws=0), all read 23 Dec 2026, 08:12 to 08:16 IST.
// Each one also read the same at 01:30 or 06:52 IST, except the first two, which were new at 08:12.
export const SERPS: Serp[] = [
  // Boris Brejcha: two ads and Google's AI answer sit above the results.
  { q: "spacetech arena bangalore", img: "/work/ccd-case/spacetech.jpg", w: 1120, h: 1072, line: "First on the page, above Google's own AI answer, which links to us, and above Skillbox, which sells the tickets." },
  { q: "boris brejcha india tour 2026 delhi", img: "/work/ccd-case/boris.jpg", w: 1449, h: 532, line: "First result under the ads and Google's AI answer, above Bandsintown, Facebook and the artist's own website." },
  { q: "mrak bangalore", img: "/work/ccd-case/mrak.jpg", w: 1120, h: 600, line: "Third link on the page, above Skillbox, which sells the tickets, and above BookMyShow." },
  { q: "adam trigger buen delhi", img: "/work/ccd-case/adam.jpg", w: 1120, h: 1072, line: "First on the page, and the link inside Google's own AI answer. The sellers, Mepass and Skillbox, come after." },
  { q: "yussef dayes mumbai", img: "/work/ccd-case/yussef.jpg", w: 1120, h: 402, line: "First on the page, above the seller, three weeks after the show. Google's AI answer links to us here too." },
  { q: "khxdeej booking", img: "/work/ccd-case/khxdeej.jpg", w: 1120, h: 480, line: "First for booking the artist, above the artist's own Instagram, then Resident Advisor and Skillbox. Google's AI answer sends people to our page too." },
  { q: "yanamaste india tour", img: "/work/ccd-case/yanamaste.jpg", w: 1120, h: 622, line: "Second, one place above Bandsintown." },
];

// Sites found below us on the live searches above. Rating: Ahrefs domain rating, free tool, read 23 Dec 2026.
// District (78) is left out because no search was found with us above it.
export const ABOVE: { n: string; v: number; on?: string }[] = [
  { n: "Bandsintown", v: 91, on: "yanamaste india tour, boris brejcha india tour 2026 delhi" },
  { n: "Resident Advisor", v: 87, on: "khxdeej booking" },
  { n: "BookMyShow", v: 82, on: "mrak bangalore" },
  { n: "Skillbox", v: 69, on: "spacetech arena bangalore, mrak bangalore, adam trigger buen delhi, khxdeej booking" },
  { n: "Cats Can Dance", v: 6 },
];

// Where we came on live Google India, 23 Dec 2026, and who was under us. Times are on SERPS above.
export const BOARD: { q: string; at: string; under: string[] }[] = [
  { q: "spacetech arena bangalore", at: "1st", under: ["Skillbox", "Mepass", "Fomo"] },
  { q: "boris brejcha india tour 2026 delhi", at: "1st", under: ["Bandsintown", "Facebook", "the artist's own website"] },
  { q: "khxdeej booking", at: "1st", under: ["Resident Advisor", "Skillbox", "the artist's own Instagram"] },
  { q: "adam trigger buen delhi", at: "1st", under: ["Mepass", "Skillbox"] },
  { q: "yussef dayes mumbai", at: "1st", under: ["the ticket seller"] },
  { q: "yanamaste india tour", at: "2nd", under: ["Bandsintown"] },
  { q: "mrak bangalore", at: "3rd", under: ["Skillbox", "BookMyShow"] },
];

// From our page going up (published_at in the CCD database) to the end of its first day on Google, rounded up to whole days,
// and the average position it had that day in Search Console. Search Console days run on Pacific time. Read 23 Dec 2026.
// Spacetech 15 Dec 00:12 IST, 37 h, 3.3. Yussef Dayes 17 Nov 03:31, 34 h, 3.3. Yanamaste Bangalore 22 Nov 09:39, 52 h, 4.7.
// Boris Brejcha Delhi 10 Dec 14:02, 96 h, 5.9. Adam Trigger Delhi 10 Dec 00:22, 205 h, 5.0.
export const SPEED: { n: string; days: number; at: string }[] = [
  { n: "Yussef Dayes, Mumbai", days: 2, at: "3rd" },
  { n: "Spacetech, Bangalore", days: 2, at: "3rd" },
  { n: "Yanamaste, Bangalore", days: 3, at: "5th" },
  { n: "Boris Brejcha, Delhi", days: 4, at: "6th" },
  { n: "Adam Trigger, Delhi", days: 9, at: "5th" },
];

// Spacetech Festival Arena NYE. Listed: listed_at, the time on the gig calendar we read. Found: created_at. Live: published_at. All IST.
export const RACE: { d: string; t: string; h: string }[] = [
  { d: "14 Dec", t: "7:37 PM", h: "The show is listed" },
  { d: "15 Dec", t: "12:04 AM", h: "My site finds it" },
  { d: "15 Dec", t: "12:12 AM", h: "Our page is live" },
  { d: "16 Dec", t: "Day 2", h: "It averages third on Google" },
  { d: "23 Dec", t: "Day 8", h: "It is first, above the company selling the tickets" },
];

// Google Search Console, 15 to 21 Nov against 15 to 21 Dec 2026, all countries. Read 23 Dec 2026, 06:50 IST.
// "First page" is an average position of 10.4 or better. Google lists 1,000 searches at most and December hit that limit, so 728 is a floor.
// "Top three" is 3.4 or better, India only, seven days to 21 Dec, read 23 Dec 2026, 08:09 IST, also from a capped list.
export const MONTH = { shownA: "6,910", shownB: "99,873", pageA: "409", pageB: "728", top3: "103" };

// Vercel Web Analytics, page views, 18 to 22 Dec 2026 (UTC days).
export const VIEWS = { all: 24907, india: 2595, china: 14618 };

export const MOVES: { h: string; p: string }[] = [
  { h: "Go where the ticket sellers don't", p: "Sellers have a page for the show. The after party, the artist and how to book them were mostly left alone. I started there, because a small site can win a search that nobody is looking after." },
  { h: "One page for one question", p: "People type a name and a city. Every show and every artist gets one page, and the date, venue, lineup and ticket link sit at the top of it. If a page only made sense for Google, I didn't build it." },
  { h: "Be early, and be right", p: "A new show is on the site within minutes of us publishing it. Every fact keeps its source, and a night needs an artist or promoter we trust behind it before we recommend it." },
  { h: "Write once for Google and for AI", p: "The same plain answer that ranks is the one AI assistants quote. Of the first 20 booking requests I could trace, 15 came from ChatGPT." },
  { h: "Don't break what works", p: "The titles and pages that rank are locked. Every change is checked against the live site before it goes out." },
];

export const LOG: { d: string; h: string; p: string }[] = [
  { d: "30 Oct", h: "I start again", p: "Search engines couldn't read the words on my earlier versions, so I rebuild the whole site on a plain stack that shows them to everyone." },
  { d: "5 Nov", h: "The first booking request comes in", p: "Someone finds an artist on the site and asks to book them, six days after the first commit." },
  { d: "18 Nov", h: "Third on Google for Yussef Dayes", p: "He is playing Mumbai on 2 December. Our page averages third the day after it goes up, and stays in the top five until the show." },
  { d: "15 Dec", h: "Spacetech goes up in eight minutes", p: "The site finds the show just after midnight and the page is live eight minutes later. By the next day it averages third." },
  { d: "20 Dec", h: "The Economic Times quotes us", p: "Satwik and I are quoted on Fred again..'s India tour and what it does for the artists who opened." },
  { d: "23 Dec", h: "First on Google, and inside the AI apps", p: "Five searches put us first, above Skillbox, Bandsintown and Resident Advisor. The same week, you can ask for a night or an artist inside an AI assistant and book from there. I built that too." },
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
