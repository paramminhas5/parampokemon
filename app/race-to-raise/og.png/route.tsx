import { ImageResponse } from "next/og";
import { RTR_FN } from "@/lib/raceToRaise";

export const revalidate = 86400;

type Race = { name: string; league: string | null; racing: number; status: string };

export async function GET() {
  let races: Race[] = [];
  try {
    const res = await fetch(`${RTR_FN}/rpc/api_races`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
      next: { revalidate: 86400 },
    });
    if (res.ok) races = await res.json();
  } catch {}
  const live = races.filter((r) => r.league && r.status !== "finished");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: "#faf7f0", color: "#141311", padding: "64px 72px" }}>
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#77736a", textTransform: "uppercase" }}>A daily game by Param Minhas</div>
        <div style={{ display: "flex", fontSize: 112, fontWeight: 700, marginTop: 28, borderBottom: "6px solid #141311", paddingBottom: 24 }}>Race to Raise</div>
        <div style={{ display: "flex", fontSize: 40, marginTop: 32, color: "#3a3833", lineHeight: 1.3 }}>
          India&apos;s youngest startups, ranked every day by their chance of raising the next round.
        </div>
        <div style={{ display: "flex", gap: 48, marginTop: "auto" }}>
          {live.map((r) => (
            <div key={r.name} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 64, fontWeight: 700, color: "#b7791f" }}>{r.racing}</div>
              <div style={{ display: "flex", fontSize: 26, color: "#77736a" }}>racing in {r.name.replace(/^The /, "the ")}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
