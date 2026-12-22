import { NextResponse } from "next/server";
import { checkSite } from "@/lib/sitecheck";

export const runtime = "nodejs";
export const maxDuration = 20;
// Run next to Indian sites so "responds quickly" is measured from India, not the US.
export const preferredRegion = "bom1";

const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "anon";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60_000);
  if (recent.length >= 12) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const body = await req.json().catch(() => ({}));
  const url = typeof body.url === "string" ? body.url.trim().slice(0, 300) : "";
  if (!url) return NextResponse.json({ ok: false, error: "no_url" }, { status: 400 });
  try {
    const report = await checkSite(url);
    return NextResponse.json({ ok: true, report });
  } catch (e) {
    const m = (e as Error).message || "";
    const error = m === "bad_url" || m === "blocked" || m === "empty" ? m : m.startsWith("status_") ? m : /abort|timeout/i.test(m) ? "timeout" : "unreachable";
    return NextResponse.json({ ok: false, error }, { status: 200 });
  }
}
