import { buildIndex, htmlResponse } from "@/lib/raceToRaise";

// paramminhas.com/race-to-raise: the daily startup game, with today's moves in the server HTML.
export const revalidate = 3600;

export async function GET() {
  const { status, html } = await buildIndex();
  return htmlResponse(html, status);
}
