// /work: everything Param Minhas has built, the brands and clients he has worked with, and what he offers.
// Rules: facts only from this site, llms-full.txt, hyperiterate.com/work or linked press. No invented clients,
// numbers, prices or testimonials. No em dashes.

export type Service = { id: string; name: string; line: string; includes: string[] };

export const SERVICES: Service[] = [
  {
    id: "brand",
    name: "Brand building",
    line: "Name, story, identity and the first community. The same work that built SoleSearch to 350K+ people.",
    includes: ["Positioning and naming", "Identity and design system", "Launch plan and first 1,000 fans"],
  },
  {
    id: "marketing",
    name: "Marketing and growth",
    line: "Demand that compounds: search, AI answers, content, partnerships and paid only where it pays back.",
    includes: ["Go-to-market plan", "SEO and AI search visibility", "Content, social and performance"],
  },
  {
    id: "websites",
    name: "Websites",
    line: "Fast sites that rank, get cited by ChatGPT and turn visitors into enquiries. Designed and built in-house.",
    includes: ["Design and build (Next.js)", "Structured data and llms.txt", "Forms, analytics and tracking"],
  },
  {
    id: "cmo",
    name: "Fractional CMO",
    line: "A senior marketing lead without the full-time hire. I set the plan, run the team and own the numbers.",
    includes: ["Strategy and budget", "Hiring and running the team", "Weekly numbers you can see"],
  },
];

export type Pic = { src: string; alt: string; credit?: string; href?: string; tall?: boolean; video?: boolean; loop?: string };
export type Case = {
  name: string;
  role: string;
  years: string;
  url?: string;
  urlLabel?: string;
  tagline: string;
  study?: string; // path of the full case study page
  pics: Pic[]; // first one is the big picture
  metrics: { n: string; l: string }[];
  did: string[];
  press?: { outlet: string; url: string }[];
  timeline?: { y: string; t: string }[];
};

// Selected work, biggest first. Photos are real: live-site screenshots (21 Dec 2026) or press photos credited
// to the outlet and linked to the article.
export const CASES: Case[] = [
  {
    name: "SoleSearch",
    role: "Co-founder and CEO",
    years: "2020 to 2024",
    url: "https://www.vice.com/en/article/india-genz-sneakerheads-sneaker-resellers-hype/",
    urlLabel: "Read the VICE feature",
    tagline: "Started as an Instagram page that pulled India's sneaker resellers into one place. Grew into the country's leading sneaker and streetwear marketplace, with stores, a festival and a brand people queued for.",
    pics: [
      { src: "/work/sneakinout-loop.jpg", loop: "/work/sneakinout-loop.mp4", alt: "SneakinOut 2.0 by SoleSearch: stage, sneaker walls, DJs and the crowd", credit: "SneakinOut 2.0 film" },
      { src: "/work/solesearch-concept-store.jpg", alt: "SoleSearch concept store sneaker wall, Mumbai", credit: "Luxebook", href: "https://luxebook.in/solesearch-launches-concept-store-for-luxury-sneakers/" },
      { src: "/work/solesearch-sneakinout.jpg", alt: "SneakinOut 3.0 by SoleSearch and Swiggy SteppinOut, Bengaluru", credit: "SneakinOut", href: "https://geo-traveller.com/gear-up-for-sneakinout-3-0-indias-premier-sneaker-and-lifestyle-festival/" },
      { src: "/work/solesearch-site-promo.jpg", alt: "SoleSearch website launch film", credit: "Launch film", href: "https://www.youtube.com/watch?v=clyjgkVxWV0", video: true },
      { src: "/work/solesearch-khar-store.jpg", alt: "SoleSearch flagship store in Khar, Mumbai", credit: "Khar store", href: "https://www.indianretailer.com/article/fashion-beauty/startup/solesearch-gen-z-radar-flagship-store-launch-khar" },
      { src: "/work/solesearch-rapport-store.jpg", alt: "SoleSearch store inside Rapport, Hyderabad", credit: "Hyderabad", href: "https://www.imagesbof.in/rapport-x-solesearch-collaborative-store-in-hyderabad-brings-best-of-streetwear-footwear/" },
      { src: "/work/solesearch-sneaker-wall.jpg", alt: "SoleSearch sneaker wall at a live event", credit: "Storyboard18", href: "https://www.storyboard18.com/how-it-works/sneaker-culture-in-india-women-are-buying-as-many-sneakers-as-men-says-solesearchs-param-minhas-2518.htm" },
    ],
    metrics: [
      { n: "$6M+", l: "GMV, 2022 to 2024" },
      { n: "350K+", l: "community" },
      { n: "250K", l: "monthly sessions, peak 310K" },
      { n: "₹2Cr+", l: "peak month" },
      { n: "$795K", l: "raised" },
      { n: "30+", l: "live events" },
    ],
    did: [
      "Built everything first myself: the brand, the website and marketplace, the content, the drops, the stores and the events. Then hired the team to run it.",
      "Grew it with community, drops and press instead of paid traffic: 60,000 registered users at a ₹15,000 average order.",
      "Created SneakinOut, India's sneaker festival, first with Dineout and then with Swiggy SteppinOut, in Mumbai, Bengaluru and other cities.",
      "Opened a flagship store in Khar, Mumbai, and a store with Rapport in Hyderabad.",
      "Raised from Venture Catalysts, Anthill and Cornerstone, with Rannvijay Singha joining as co-founder. Ran a 40-person team.",
    ],
    timeline: [
      { y: "2020", t: "An Instagram page that gathered India's sneaker resellers in one feed" },
      { y: "2021", t: "SneakinOut launches with Dineout as a multi-city sneaker festival" },
      { y: "2022", t: "The marketplace goes live: bid, buy and sell, every pair checked" },
      { y: "2023", t: "₹6 crore round, Khar flagship, Rapport store, SneakinOut 3.0" },
      { y: "2024", t: "VICE features SoleSearch in its story on India's Gen Z resellers" },
    ],
    press: [
      { outlet: "VICE", url: "https://www.vice.com/en/article/india-genz-sneakerheads-sneaker-resellers-hype/" },
      { outlet: "Forbes India", url: "https://www.forbesindia.com/article/storyboard18/india-is-sneaking-in-a-billiondollar-industry-in-shoe-boxes/75671/1" },
      { outlet: "Storyboard18", url: "https://www.storyboard18.com/how-it-works/sneaker-culture-in-india-women-are-buying-as-many-sneakers-as-men-says-solesearchs-param-minhas-2518.htm" },
      { outlet: "Business of Fashion", url: "https://businessoffashion.com/articles/global-markets/when-will-indias-streetwear-scene-become-big-business/" },
      { outlet: "Open", url: "https://openthemagazine.com/feature/second-coming-2/" },
      { outlet: "The Established", url: "https://www.theestablished.com/style/sneakers/can-indias-sneaker-reseller-business-survive-the-global-sneaker-hype-crash" },
      { outlet: "Indian Retailer", url: "https://www.indianretailer.com/article/fashion-beauty/startup/solesearch-gen-z-radar-flagship-store-launch-khar" },
      { outlet: "Entrackr", url: "https://entrackr.com/2023/05/street-culture-brand-solesearch-raises-maiden-fund/" },
      { outlet: "PR Newswire", url: "https://www.prnewswire.com/in/news-releases/steppinout-by-dineout-amp-sole-search-india-launches-sneakinout-india-s-largest-sneaker-fest-811406055.html" },
    ],
  },
  {
    name: "Cats Can Dance",
    role: "Co-founder, with Satwik Harisenani",
    years: "2026 to now",
    url: "https://catscandance.com",
    urlLabel: "catscandance.com",
    tagline: "India's home for independent and electronic music: every good night, every artist, and a way to book them.",
    study: "/work/cats-can-dance",
    pics: [
      { src: "/work/catscandance.jpg", alt: "Cats Can Dance home page" },
      { src: "/work/ccd-whats-on.jpg", alt: "What's on in India, Cats Can Dance", tall: true },
      { src: "/work/ccd-artists.jpg", alt: "Artists in India, Cats Can Dance", tall: true },
      { src: "/work/ccd-press.jpg", alt: "Cats Can Dance press page", tall: true },
    ],
    metrics: [
      { n: "9x", l: "more clicks from Google in a month" },
      { n: "1,865", l: "artist pages" },
      { n: "345", l: "upcoming nights listed, 23 December" },
    ],
    did: [
      "Brand, product, design and growth: nights, artist pages, bookings, alerts and fan rewards.",
      "Search and AI visibility: artist pages built to rank and to be the source ChatGPT cites.",
      "Quoted in The Economic Times on Fred again..'s India tour and the openers' numbers.",
    ],
    press: [{ outlet: "The Economic Times", url: "https://economictimes.indiatimes.com/industry/media/entertainment/fred-agains-india-tour-puts-indian-electronic-music-on-the-global-stage/articleshow/136890039.cms" }],
  },
  {
    name: "Octo and ALIA",
    role: "Founding team, head of growth",
    years: "2013 to 2017",
    url: "https://www.slideshare.net/paramminhas",
    urlLabel: "The original decks on SlideShare",
    tagline: "AI agents before anyone called them that: my first WhatsApp chatbot in 2013, then an AI marketing platform that became Quartic.ai.",
    pics: [
      { src: "/work/alia-company.jpg", alt: "ALIA deck: building AI agents for the future", credit: "SlideShare", href: "https://www.slideshare.net/slideshow/param-minhas-project-alia/71004863" },
      { src: "/work/alia-product.jpg", alt: "ALIA, an AI agent for conversations inside WhatsApp, WeChat and Telegram", credit: "SlideShare", href: "https://www.slideshare.net/slideshow/param-minhas-project-alia/71004863" },
      { src: "/work/octo-deck.jpg", alt: "Octo-matic, mobile marketing orchestration AI", credit: "SlideShare", href: "https://www.slideshare.net/slideshow/param-minhas-octo-marketing-deck/71004948" },
      { src: "/work/octo-meet-joe.jpg", alt: "Meet Joe, the Octo seller platform sales deck", credit: "SlideShare", href: "https://www.slideshare.net/slideshow/param-minhas-sales-presentation/71004651" },
    ],
    metrics: [
      { n: "2013", l: "first WhatsApp chatbot, AHit" },
      { n: "2016", l: "ALIA, an AI agent for chat apps" },
      { n: "Acquired", l: "Octo became Quartic.ai" },
    ],
    did: [
      "Built AHit, a chatbot on WhatsApp, in 2013, years before bots were a product category.",
      "Wrote and designed ALIA, an AI agent for natural conversations inside WhatsApp, WeChat and Telegram, and the Octo decks that pitched AI-driven marketing.",
      "Built Octo's marketing from scratch and rebuilt its product dashboard with the engineers. Octo was acquired and rebuilt as Quartic.ai.",
      "Came back to Quartic.ai as director of product marketing (2020 to 2022): brand, website, collateral and press for an enterprise AI company.",
    ],
  },
  {
    name: "Hab Housing",
    role: "Founder",
    years: "2012 to 2015",
    tagline: "Branded budget stays in India before OYO made the category famous. Built from a sole founder to a 16-person team, without outside money.",
    pics: [],
    metrics: [
      { n: "$120K+", l: "revenue, bootstrapped" },
      { n: "16", l: "people at peak" },
      { n: "2012", l: "launched, a year before OYO" },
    ],
    did: [
      "Named, branded and launched it, then ran sales, operations and the team.",
      "Proved the branded budget-stay model that OYO later scaled across the country.",
    ],
  },
  {
    name: "Investopad and Good Capital",
    role: "Partner, technology and marketing",
    years: "2017 to 2020",
    url: "https://www.crunchbase.com/organization/investo-pad",
    urlLabel: "Investopad on Crunchbase",
    tagline: "Ran technology and marketing as Investopad grew from a family office into Good Capital's first fund.",
    pics: [],
    metrics: [
      { n: "Meesho", l: "in the portfolio" },
      { n: "Fund I", l: "Good Capital" },
    ],
    did: [
      "Technology and marketing across Investopad's investing and coworking work.",
      "Sourcing, diligence and founder support for portfolio companies including Meesho, Entri and Simsim.",
    ],
  },
  {
    name: "ID-ID",
    role: "Founder",
    years: "2026 to now",
    url: "https://id-id.app",
    urlLabel: "id-id.app",
    tagline: "A free website, press kit and link in bio for musicians, built in one screen from their name.",
    pics: [
      { src: "/work/idid.jpg", alt: "ID-ID home page" },
      { src: "/work/idid-phone.jpg", alt: "ID-ID on a phone", tall: true },
    ],
    metrics: [{ n: "1,686", l: "artists already have one" }],
    did: ["Product, brand and build: type a name and the page fills itself from the artist's own links."],
  },
];

export const MORE: { name: string; line: string; url: string; shot?: string }[] = [
  { name: "Iterate", line: "My small marketing studio: brand, content and AI search for a few clients.", url: "https://www.hyperiterate.com/work", shot: "/work/iterate-work.jpg" },
  { name: "Race to Raise", line: "A daily league table of India's youngest startups and their chance of raising next.", url: "/race-to-raise", shot: "/work/race-to-raise.jpg" },
  { name: "Param Quest", line: "This site: 15 years of work as a playable Pokemon-style RPG.", url: "/play", shot: "/work/paramquest.jpg" },
];

// Iterate engagements, as listed on hyperiterate.com/work (2025).
export const CLIENTS: { name: string; field: string; result: string }[] = [
  { name: "ChargeZone", field: "EV charging", result: "Dynamic pricing across 13,000 charge points, shipped in 6 weeks" },
  { name: "Noida International Airport", field: "Aviation", result: "Brand and AI visibility for India's newest airport" },
  { name: "Rajasthan Tourism", field: "Travel and culture", result: "Citation authority across ChatGPT, Perplexity and Google AI Mode" },
  { name: "Pickyourtrail", field: "Travel tech", result: "Itinerary copilot handling 70% of pre-sales volume" },
  { name: "Monkspaces", field: "Co-living", result: "From zero AI citations to first recommendation in its category" },
  { name: "Coliwoo", field: "Co-living", result: "Full demand system, brief to live in 18 days" },
  { name: "BILLIONE / eMAP", field: "Aviation mobility", result: "Airside operations platform" },
];

// Earlier roles, from the resume.
export const EARLIER: { name: string; role: string; years: string; line: string }[] = [
  { name: "Fere.ai", role: "CMO", years: "2025", line: "Built growth and marketing from scratch for an AI agent platform." },
  { name: "GetRightPrice", role: "Founding team", years: "2011 to 2012", line: "India's first price-comparison engine for electronics." },
];
