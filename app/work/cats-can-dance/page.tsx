import type { Metadata } from "next";
import { CaseStudy, type CaseLook } from "@/components/case/CaseStudy";

// Draft: noindex and unlinked until Param picks a look and approves the words.
export const metadata: Metadata = {
  title: "Cats Can Dance case study: from nothing to outranking ticket sellers on Google",
  description: "How Param Minhas took catscandance.com from no Google traffic to 925 clicks a week in under eight weeks, with the searches, the numbers and what he did differently.",
  alternates: { canonical: "https://paramminhas.com/work/cats-can-dance" },
  robots: { index: false, follow: false },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v } = await searchParams;
  return <CaseStudy look={(["a", "b", "c"].includes(v || "") ? v : "a") as CaseLook} />;
}
