import { RTR_URL, htmlResponse, rebase, rtrFetchText } from "@/lib/raceToRaise";

// One company's share page, kept out of the index (thin, changes daily); the game page is the one to rank.
export const revalidate = 3600;

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string; cin: string }> }) {
  const { slug, cin } = await ctx.params;
  const s = encodeURIComponent(slug);
  const c = encodeURIComponent(cin.replace(/\.(svg|png)$/, ""));
  const { status, text } = await rtrFetchText(`/share/${s}/${c}?base=${encodeURIComponent(RTR_URL)}`);
  const html = rebase(text).replace(
    "</head>",
    `<meta name="robots" content="noindex, follow">\n</head>`,
  );
  return htmlResponse(html, status);
}
