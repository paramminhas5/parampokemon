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

export type Project = {
  name: string;
  role: string;
  years: string;
  url?: string;
  shot?: string; // /work/<file>.jpg, a real screenshot of the live site
  what: string;
  numbers: string[];
  kind: "built" | "client";
};

export const BUILT: Project[] = [
  {
    name: "Cats Can Dance",
    role: "Founder",
    years: "2026 to now",
    url: "https://catscandance.com",
    shot: "/work/catscandance.jpg",
    what: "India's platform for independent and electronic music: nights, artist pages, bookings and alerts. Brand, product, site and growth.",
    numbers: ["1,000+ artists", "2,000+ nights", "Quoted in The Economic Times"],
    kind: "built",
  },
  {
    name: "Iterate",
    role: "Founder and creative director",
    years: "2026 to now",
    url: "https://www.hyperiterate.com",
    shot: "/work/iterate.jpg",
    what: "AI-native marketing studio. A five-person pod with AI agents doing what agencies staff thirty people for.",
    numbers: ["7 client engagements", "ChargeZone shipped in 6 weeks"],
    kind: "built",
  },
  {
    name: "ID-ID",
    role: "Founder",
    years: "2026 to now",
    url: "https://id-id.app",
    shot: "/work/idid.jpg",
    what: "A free website, press kit and link in bio for DJs and artists, built in one screen.",
    numbers: ["Part of Cats Can Dance"],
    kind: "built",
  },
  {
    name: "SoleSearch",
    role: "Co-founder and CEO",
    years: "2022 to 2024",
    url: "https://www.vice.com/en/article/india-genz-sneakerheads-sneaker-resellers-hype/",
    what: "India's leading sneaker and streetwear marketplace, with SneakinOut, stores in Mumbai and Hyderabad and a 40-person team.",
    numbers: ["$6M+ GMV", "350K+ community", "$795K raised", "30+ live events"],
    kind: "built",
  },
  {
    name: "Race to Raise",
    role: "Maker",
    years: "2026",
    url: "https://paramminhas.com/race-to-raise",
    shot: "/work/race-to-raise.jpg",
    what: "A daily league table of India's youngest startups and their chance of raising the next round.",
    numbers: ["Updates every day"],
    kind: "built",
  },
  {
    name: "Param Quest",
    role: "Designer and developer",
    years: "2025",
    url: "https://paramminhas.com/play",
    shot: "/work/paramquest.jpg",
    what: "This site: 15 years of work told as a playable Pokemon-style RPG.",
    numbers: ["10 zones", "9 gym battles"],
    kind: "built",
  },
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
  { name: "Quartic.ai", role: "Director of Product Marketing", years: "2020 to 2022", line: "Brand, website, collateral and press for an enterprise AI company." },
  { name: "Good Capital", role: "Partner, Growth and Technology", years: "2017 to 2020", line: "Sourcing and founder support across a portfolio including Meesho." },
  { name: "Octo", role: "Founding team, head of growth", years: "2016 to 2017", line: "AI marketing platform, acquired and rebuilt as Quartic.ai." },
  { name: "Hab Housing", role: "Founder", years: "2012 to 2015", line: "Branded budget stays, 16 people across three cities, bootstrapped." },
  { name: "GetRightPrice", role: "Founding team", years: "2011 to 2012", line: "India's first price-comparison engine for electronics." },
];
