import type { Metadata } from "next";
import { WorkPage } from "@/components/work/WorkPage";
import { SERVICES, CLIENTS } from "@/lib/work";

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

export default function Page() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": "https://paramminhas.com/work#service",
    name: "Param Minhas: brand building, marketing, websites and fractional CMO",
    url: "https://paramminhas.com/work",
    founder: { "@id": "https://paramminhas.com/#person" },
    provider: { "@id": "https://paramminhas.com/#person" },
    areaServed: ["India", "Worldwide"],
    address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Services",
      itemListElement: SERVICES.map((x) => ({
        "@type": "Offer",
        itemOffered: { "@type": "Service", name: x.name, description: x.line },
      })),
    },
    knowsAbout: ["Brand building", "Fractional CMO", "Growth marketing", "Website design", "SEO", "Generative Engine Optimization", "Creative direction"],
    review: undefined,
    subjectOf: CLIENTS.map((c) => ({ "@type": "CreativeWork", name: `${c.name}: ${c.result}` })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <WorkPage />
    </>
  );
}
