import { rtrFetchText } from "@/lib/raceToRaise";

export const revalidate = 3600;

export async function GET() {
  const { status, text } = await rtrFetchText("/site/rulebook");
  return new Response(text, {
    status,
    headers: { "content-type": "text/markdown; charset=utf-8", "cache-control": "public, s-maxage=3600" },
  });
}
