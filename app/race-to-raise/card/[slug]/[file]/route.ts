import { RTR_FN } from "@/lib/raceToRaise";

export async function GET(_req: Request, ctx: { params: Promise<{ slug: string; file: string }> }) {
  const { slug, file } = await ctx.params;
  const cin = encodeURIComponent(file.replace(/\.(svg|png)$/, ""));
  return Response.redirect(`${RTR_FN}/card/${encodeURIComponent(slug)}/${cin}.png`, 302);
}
