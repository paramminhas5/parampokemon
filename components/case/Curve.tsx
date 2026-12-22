"use client";
import { useState } from "react";
import { CLICKS, MARKS, START } from "@/lib/ccd-case";
import s from "./case.module.css";

const DAY = 864e5;
const fmt = (i: number) => new Date(START + i * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

// Clicks from Google per day. One series, one axis, hover or drag to read any day.
export function Curve({ tall = false }: { tall?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const W = 1000, H = tall ? 460 : 340, B = 34, T = 34, max = 200;
  const x = (i: number) => (i / (CLICKS.length - 1)) * W;
  const y = (v: number) => H - B - (v / max) * (H - B - T);
  const line = CLICKS.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setAt(Math.max(0, Math.min(CLICKS.length - 1, Math.round(((e.clientX - r.left) / r.width) * (CLICKS.length - 1)))));
  };
  return (
    <figure className={s.curve}>
      <figcaption className={s.curveCap}>
        <b>Clicks from Google, per day</b>
        <span aria-live="polite">{at === null ? "Touch to read a day" : `${fmt(at)}: ${CLICKS[at]} clicks`}</span>
      </figcaption>
      <div className={s.plot} style={{ aspectRatio: `${W} / ${H}` }}>
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(null)} role="img" aria-label="Clicks from Google per day, near zero until mid November 2026, then climbing to 184 on 19 December">
          {[50, 100, 150].map((v) => <line key={v} x1="0" x2={W} y1={y(v)} y2={y(v)} className={s.grid} />)}
          <line x1="0" x2={W} y1={y(0)} y2={y(0)} className={s.base} />
          <path d={`${line}L${W} ${y(0)}L0 ${y(0)}Z`} className={s.area} />
          <path d={line} className={s.line} pathLength={1} vectorEffect="non-scaling-stroke" />
          {at !== null && <line x1={x(at)} x2={x(at)} y1={T} y2={y(0)} className={s.cross} vectorEffect="non-scaling-stroke" />}
        </svg>
        {[50, 100, 150].map((v) => <span key={v} className={s.tick} style={{ top: `${(y(v) / H) * 100}%` }}>{v}</span>)}
        {MARKS.map((m) => {
          const i = Math.round((Date.parse(m.day) - START) / DAY);
          return (
            <span key={m.day} className={s.mark} style={{ left: `${(x(i) / W) * 100}%`, top: `${(y(CLICKS[i]) / H) * 100}%` }}>
              <i /><em className={i > 80 ? s.markLeft : i > 60 ? s.markMid : undefined}>{m.t}</em>
            </span>
          );
        })}
        {at !== null && <i className={s.dot} style={{ left: `${(x(at) / W) * 100}%`, top: `${(y(CLICKS[at]) / H) * 100}%` }} />}
      </div>
      <div className={s.xaxis}><span>21 Sep</span><span>21 Oct</span><span>20 Nov</span><span>20 Dec</span></div>
      <p className={s.src}>Source: Google Search Console, 21 September to 20 December 2026. A click is only counted when someone picks us on Google, so page-copying robots don&apos;t show up here.</p>
    </figure>
  );
}
