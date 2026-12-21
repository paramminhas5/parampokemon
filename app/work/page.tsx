import type { Metadata } from "next";
import { WorkPage, type WorkVariant } from "@/components/work/WorkPage";

export const metadata: Metadata = {
  title: "Work with Param Minhas: brand building, marketing, websites and fractional CMO",
  description:
    "Hire Param Minhas for brand building, marketing and growth, websites and fractional CMO work. 15+ years: SoleSearch ($6M+ GMV), Cats Can Dance, Iterate. Clients include ChargeZone, Noida International Airport and Rajasthan Tourism.",
  alternates: { canonical: "https://paramminhas.com/work" },
  openGraph: {
    title: "Work with Param Minhas",
    description: "Brand building, marketing, websites and fractional CMO. SoleSearch, Cats Can Dance, Iterate.",
    url: "https://paramminhas.com/work",
    type: "website",
  },
};

export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const { d } = await searchParams;
  const v: WorkVariant = d === "b" || d === "c" ? d : "a";
  return <WorkPage variant={v} />;
}
