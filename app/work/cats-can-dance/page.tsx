import type { Metadata } from "next";
import { CaseStudy } from "@/components/case/CaseStudy";

const SHARE = {
  title: "First on Google, above the companies selling the tickets",
  description: "How I built catscandance.com, with the live results and how fast they came.",
  images: [{ url: "https://paramminhas.com/work/ccd-case/share.png", width: 1200, height: 630, alt: "Google results for spacetech arena bangalore, with catscandance.com first and Skillbox under it" }],
};

export const metadata: Metadata = {
  title: "Cats Can Dance case study: first on Google, above the ticket sellers",
  description: "How Param Minhas got catscandance.com to first on Google in days, above Skillbox, Bandsintown and Resident Advisor, with the live results and what he did differently.",
  alternates: { canonical: "https://paramminhas.com/work/cats-can-dance" },
  openGraph: { ...SHARE, type: "article", url: "https://paramminhas.com/work/cats-can-dance", siteName: "Param Minhas" },
  twitter: { ...SHARE, card: "summary_large_image", creator: "@paramminhas", site: "@paramminhas" },
};

export default function Page() {
  return <CaseStudy />;
}
