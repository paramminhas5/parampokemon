import type { Metadata } from "next";
import { CaseStudy } from "@/components/case/CaseStudy";

export const metadata: Metadata = {
  title: "Cats Can Dance case study: from nothing to outranking ticket sellers on Google",
  description: "How Param Minhas took catscandance.com from no Google traffic to 925 clicks a week in under eight weeks, with the searches, the numbers and what he did differently.",
  alternates: { canonical: "https://paramminhas.com/work/cats-can-dance" },
};

export default function Page() {
  return <CaseStudy />;
}
