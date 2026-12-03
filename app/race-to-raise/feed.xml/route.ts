import { RTR_URL, rtrFetchText } from "@/lib/raceToRaise";

export const revalidate = 3600;

export async function GET() {
  const { status, text } = await rtrFetchText(`/feed.xml?base=${encodeURIComponent(RTR_URL)}`);
  return new Response(text, {
    status,
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "public, s-maxage=3600" },
  });
}
