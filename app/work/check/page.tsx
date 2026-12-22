import type { Metadata } from "next";
import { SiteCheck } from "@/components/work/SiteCheck";

export const metadata: Metadata = {
  title: "Free website and brand check: see what Google and customers see",
  description:
    "Paste your website and get a free score in 20 seconds: your Google snippet, what ChatGPT reads, five more pages, WhatsApp share card, speed, email deliverability and how easy you are to contact, with the fixes written for you. By Param Minhas.",
  alternates: { canonical: "https://paramminhas.com/work/check" },
  openGraph: {
    title: "Free website and brand check",
    description: "See what Google, WhatsApp and a first-time visitor see on your site, and what to fix first.",
    url: "https://paramminhas.com/work/check",
    type: "website",
  },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ url?: string }> }) {
  const { url } = await searchParams;
  const initial = typeof url === "string" ? url.slice(0, 200) : "";
  const ld = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Free website and brand check",
    url: "https://paramminhas.com/work/check",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    creator: { "@id": "https://paramminhas.com/#person" },
    description: "Scores a website on what Google, WhatsApp and first-time visitors see, with plain fixes.",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <SiteCheck initialUrl={initial} />
    </>
  );
}
