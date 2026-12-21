// Service landing pages under /work/<slug>. One per thing people search for and hire.
// Facts only from lib/work.ts, lib/expertise.ts, linked press and hyperiterate.com/work.
// No prices, no invented clients or testimonials. No em dashes.

export type ServicePage = {
  slug: string;
  need: string; // preselected chip on the form
  title: string;
  h1: string;
  kicker: string;
  description: string;
  lead: string;
  what: { name: string; line: string }[];
  cases: string[]; // CASES names, in order
  clients: boolean; // show Iterate clients
  faqs: { q: string; a: string }[];
};

const WHO =
  "I'm Param Minhas, co-founder of Cats Can Dance, the platform for India's independent and electronic music scene, which I'm building in Bengaluru with Satwik Harisenani.";

export const SERVICE_PAGES: ServicePage[] = [
  {
    slug: "fractional-cmo",
    need: "Fractional CMO",
    title: "Fractional CMO in India: Param Minhas, Bengaluru",
    h1: "A fractional CMO who has built brands from zero",
    kicker: "Fractional CMO · India and worldwide",
    description:
      "Hire Param Minhas as a fractional CMO: 15+ years building brands from zero, ex-CEO of SoleSearch ($6M+ GMV, 350K+ community), ex-CMO Fere.ai, co-founder of Cats Can Dance. Strategy, team and numbers, without a full-time hire.",
    lead: `${WHO} Alongside it I'm a fractional CMO for a few founders at a time. I've done the job as CMO at Fere.ai and as CEO of SoleSearch ($6M+ in sales).`,
    what: [
      { name: "The plan", line: "Positioning, go-to-market and a budget that matches your stage, written down in week one." },
      { name: "The team", line: "Hiring, briefing and running in-house people, freelancers and agencies so the work actually ships." },
      { name: "The numbers", line: "One weekly view of what's working: traffic, leads, sales and cost per customer." },
      { name: "The brand", line: "A clear story and look that make every channel cheaper, from search to sales decks." },
    ],
    cases: ["SoleSearch", "Cats Can Dance", "Octo and ALIA"],
    clients: false,
    faqs: [
      {
        q: "What does a fractional CMO do?",
        a: "A fractional CMO is a senior marketing leader who works part-time across a few companies. They own the marketing plan, budget, team and results, the way a full-time CMO would, for a share of the cost.",
      },
      {
        q: "When should a startup hire a fractional CMO?",
        a: "Usually when you have a product people pay for but growth depends on the founder, or when marketing spend is rising without a clear plan or numbers behind it. It's also a good step before hiring a full-time CMO, because the plan and the team are already in place.",
      },
      {
        q: "What has Param Minhas done as a marketing leader?",
        a: "He was CEO of SoleSearch, India's leading sneaker and streetwear marketplace ($6M+ GMV, 350K+ community), CMO at the AI agent platform Fere.ai, director of product marketing at Quartic.ai and head of growth at Octo. He founded Hab Housing, built AI chatbots from 2013, and co-founded Cats Can Dance.",
      },
      {
        q: "Do you work with companies outside India?",
        a: "Yes. I'm based in Bengaluru and work with teams in India and abroad.",
      },
      {
        q: "How much does it cost?",
        a: "It depends on the stage and the hours. Send a short note on what you're building and I'll reply with a scope and a price.",
      },
    ],
  },
  {
    slug: "brand-building",
    need: "Brand building",
    title: "Brand building for startups in India: Param Minhas",
    h1: "Brand building for founders who want to be chosen",
    kicker: "Brand building · Positioning · Identity",
    description:
      "Brand building for startups and culture brands by Param Minhas: positioning, naming, identity and the first community. Built SoleSearch to 350K+ people and $6M+ GMV; co-founder of Cats Can Dance.",
    lead: `${WHO} I love the early part of a brand, and I help founders with it: what you stand for, how you look, and the first community. It's how SoleSearch became a brand people queued for.`,
    what: [
      { name: "Positioning and naming", line: "Who it's for, why it wins and what to call it, tested against the market you're entering." },
      { name: "Identity and design system", line: "Logo, type, colour and the rules that keep every screen and post on brand." },
      { name: "Story and voice", line: "The few lines your team, your site and your investors all repeat." },
      { name: "The first 1,000 fans", line: "Community, drops, events and press: the playbook that grew SoleSearch without paid traffic." },
    ],
    cases: ["SoleSearch", "Hab Housing", "Cats Can Dance"],
    clients: false,
    faqs: [
      {
        q: "What does brand building include?",
        a: "Positioning (who it's for and why it wins), naming, visual identity, voice, and the launch plan that puts the brand in front of its first customers.",
      },
      {
        q: "Which brands has Param Minhas built?",
        a: "SoleSearch (sneakers and streetwear, $6M+ GMV, 350K+ community), Cats Can Dance (independent and electronic music), ID-ID (free websites for musicians) and Hab Housing, a branded budget-stay brand from before OYO.",
      },
      {
        q: "Do you only work with culture and music brands?",
        a: "No. Culture is where I've done the most visible work, but the same method applies to consumer, hospitality, AI and B2B brands. I've built Hab Housing in hospitality and marketed Octo and Quartic.ai in enterprise AI.",
      },
      {
        q: "How long does it take?",
        a: "A focused positioning and identity project takes a few weeks. Tell me where you are and I'll reply with a plan.",
      },
    ],
  },
  {
    slug: "websites",
    need: "Websites",
    title: "Websites for startups and brands in India: Param Minhas",
    h1: "Websites that rank, get cited and bring in enquiries",
    kicker: "Websites · SEO · AI search",
    description:
      "Fast websites for startups and brands by Param Minhas, built to rank on Google, show up in ChatGPT answers and turn visitors into enquiries. Built Cats Can Dance (1,160 artist pages) and ID-ID. Free site check included.",
    lead: `${WHO} We built its site from scratch, with 1,160 artist pages written to rank on Google and to be the source ChatGPT cites. I build the same for founders: fast, clear, easy to find and easy to contact.`,
    what: [
      { name: "Design and build", line: "Designed and built in Next.js, mobile first, fast on Indian phone networks." },
      { name: "Search and AI answers", line: "Structured data, llms.txt and pages written so Google and ChatGPT can say what you do." },
      { name: "Enquiries", line: "Forms, WhatsApp and booking that go straight to you, with every lead counted." },
      { name: "Share cards", line: "Every link looks right on WhatsApp, LinkedIn and X." },
    ],
    cases: ["Cats Can Dance", "SoleSearch", "ID-ID"],
    clients: false,
    faqs: [
      {
        q: "Can you check my current site first?",
        a: "Yes. The free site check at paramminhas.com/work/check scores your site in about 20 seconds and shows what Google and WhatsApp see, with the fixes that matter most.",
      },
      {
        q: "What do you build websites with?",
        a: "Usually Next.js on Vercel, because it's fast, ranks well and is easy to keep updated. I can also work with an existing stack.",
      },
      {
        q: "Will my site show up in ChatGPT and Google AI answers?",
        a: "Nobody can promise that, but you can make it far more likely: clear facts in the page, structured data, an llms.txt file and other sites that mention you. Cats Can Dance is built this way.",
      },
      {
        q: "How long does a website take?",
        a: "A focused site for a startup takes a few weeks from brief to live. Send what you need and I'll reply with a plan.",
      },
    ],
  },
  {
    slug: "marketing",
    need: "Marketing and growth",
    title: "Marketing and growth for startups in India: Param Minhas",
    h1: "Marketing that compounds instead of renting attention",
    kicker: "Marketing and growth · GTM · SEO and AI search",
    description:
      "Marketing and growth for startups by Param Minhas: go-to-market, SEO and AI search visibility, content, partnerships and performance where it pays back. SoleSearch ($6M+ GMV, 250K monthly sessions), Cats Can Dance, Hab Housing.",
    lead: `${WHO} I grow brands by being where people already are and building pages that keep bringing them in. That's how SoleSearch reached 250K monthly sessions with almost no paid traffic.`,
    what: [
      { name: "Go-to-market", line: "Who to reach first, with what message, on which channel, and what it should cost." },
      { name: "Search and AI visibility", line: "SEO, GEO and the pages that make Google and ChatGPT recommend you." },
      { name: "Content and community", line: "Social, events, partnerships and press that people actually share." },
      { name: "Paid, where it pays back", line: "Performance campaigns with tracking set up before the first rupee is spent." },
    ],
    cases: ["SoleSearch", "Cats Can Dance", "Octo and ALIA"],
    clients: false,
    faqs: [
      {
        q: "What kind of companies do you help with marketing?",
        a: "Startups and brands that have something people want and need a clear plan to grow it: consumer, travel, mobility, culture and B2B.",
      },
      {
        q: "Do you run paid ads?",
        a: "Yes, where they pay back. Most of the growth I've built came from community, search and partnerships first, with paid added once the numbers work.",
      },
      {
        q: "What results has this produced?",
        a: "SoleSearch reached $6M+ in sales, a 350K+ community and 250K monthly sessions. Hab Housing grew to $120K+ in revenue with no outside money, and Cats Can Dance now has 1,160 artist pages built to rank.",
      },
    ],
  },
];

export const getServicePage = (slug: string) => SERVICE_PAGES.find((p) => p.slug === slug);
