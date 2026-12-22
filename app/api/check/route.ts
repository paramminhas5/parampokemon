import { NextResponse } from "next/server";
import { checkSite } from "@/lib/sitecheck";

export const runtime = "nodejs";
export const maxDuration = 30;
// Run next to Indian sites so "responds quickly" is measured from India, not the US.
export const preferredRegion = "bom1";

const hits = new Map<string, number[]>();

// Every result is ranked against the others checked so far. Only the site address and score are kept
// (public.param_site_checks through the anon RPC record_site_check), never who ran the check.
const RANK_URL = "https://jybloszaucgqlbkzquqw.supabase.co/rest/v1/rpc/record_site_check";
const DB_KEY = process.env.ENQUIRY_DB_KEY || "sb_publishable_LklrPFlR8TjDoT9ZV8PizA_wkIL9uNR";
async function rankOf(host: string, score: number) {
  try {
    const r = await fetch(RANK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: DB_KEY, Authorization: `Bearer ${DB_KEY}` },
      body: JSON.stringify({ p_host: host, p_score: score }),
      signal: AbortSignal.timeout(2500),
    });
    const j = (await r.json()) as { ok?: boolean; sites?: number; better_than?: number | null };
    return j.ok ? { sites: j.sites || 0, betterThan: j.better_than ?? null } : null;
  } catch {
    return null;
  }
}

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
    report.rank = await rankOf(report.host, report.score);
    return NextResponse.json({ ok: true, report });
  } catch (e) {
    const m = (e as Error).message || "";
    const error = m === "bad_url" || m === "blocked" || m === "empty" ? m : m.startsWith("status_") ? m : /abort|timeout/i.test(m) ? "timeout" : "unreachable";
    return NextResponse.json({ ok: false, error }, { status: 200 });
  }
}
