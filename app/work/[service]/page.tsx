import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICE_PAGES, getServicePage } from "@/lib/service-pages";
import { ServicePageView } from "@/components/work/ServicePageView";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICE_PAGES.map((p) => ({ service: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const { service } = await params;
  const p = getServicePage(service);
  if (!p) return {};
  const url = `https://paramminhas.com/work/${p.slug}`;
  return {
    title: { absolute: p.title },
    description: p.description,
    alternates: { canonical: url },
    openGraph: { title: p.title, description: p.description, url, type: "website" },
    twitter: { card: "summary_large_image", title: p.title, description: p.description },
  };
}

export default async function Page({ params }: { params: Promise<{ service: string }> }) {
  const { service } = await params;
  const p = getServicePage(service);
  if (!p) notFound();
  return <ServicePageView page={p} />;
}
