import type { Metadata } from "next";
import { CaseStudy } from "@/components/case/CaseStudy";

const SHARE = {
  title: "How I took catscandance.com from 5 Google clicks a month to 925 a week",
  description: "The searches, the numbers and what I did differently.",
  images: [{ url: "https://paramminhas.com/work/ccd-case/share.png", width: 1200, height: 630, alt: "Clicks a day from Google, 22 September to 21 December 2026, flat until mid November and then climbing" }],
};

export const metadata: Metadata = {
  title: "Cats Can Dance case study: from nothing to outranking ticket sellers on Google",
  description: "How Param Minhas took catscandance.com from no Google traffic to 925 clicks a week in under eight weeks, with the searches, the numbers and what he did differently.",
  alternates: { canonical: "https://paramminhas.com/work/cats-can-dance" },
  openGraph: { ...SHARE, type: "article", url: "https://paramminhas.com/work/cats-can-dance", siteName: "Param Minhas" },
  twitter: { ...SHARE, card: "summary_large_image", creator: "@paramminhas", site: "@paramminhas" },
};

export default function Page() {
  return <CaseStudy />;
}
