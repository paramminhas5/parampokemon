import Link from "next/link";
import { ABOVE, BOARD, LOG, MONTH, MOVES, NOW, PARTS, RACE, SERPS, SOLVES, SPEED, VIEWS, type Serp } from "@/lib/ccd-case";
import { EnquiryForm } from "@/components/work/EnquiryForm";
import w from "@/components/work/work.module.css";
import { archivo } from "./font";
import s from "./case.module.css";

export type Opening = "page" | "board" | "clock";

const google = (q: string) => `https://www.google.co.in/search?q=${encodeURIComponent(q)}&gl=in&pws=0`;

function Shot({ r }: { r: Serp }) {
  return (
    <figure className={s.serp}>
      <a href={google(r.q)} target="_blank" rel="noopener" className={s.q}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <span>{r.q}</span><small>Search it</small>
      </a>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={r.img} width={r.w} height={r.h} alt={`Google India results for ${r.q}. ${r.line}`} />
      <figcaption>{r.line}</figcaption>
    </figure>
  );
}

const Board = () => (
  <ol className={s.board}>
    {BOARD.map((b) => (
      <li key={b.q}>
        <b>{b.at}</b>
        <a href={google(b.q)} target="_blank" rel="noopener">{b.q}</a>
        <span>above {b.under.map((u, i) => <span key={u}>{i > 0 && (i === b.under.length - 1 ? " and " : ", ")}<strong>{u}</strong></span>)}</span>
      </li>
    ))}
  </ol>
);

const Race = () => (
  <ol className={s.race}>{RACE.map((r) => <li key={r.t}><small>{r.d}</small><b>{r.t}</b><span>{r.h}</span></li>)}</ol>
);

const WHO = "Cats Can Dance is the music company I co-founded with Satwik Harisenani. I built the whole product myself, from the idea to the code, with no agency, no engineers and no ad spend. This version started on 30 October 2026.";

function Hero({ opening }: { opening: Opening }) {
  if (opening === "board") {
    return (
      <header className={s.hero}>
        <h1>First on Google, above the companies selling the tickets.</h1>
        <p className={s.lead}>{WHO}</p>
        <Board />
      </header>
    );
  }
  if (opening === "clock") {
    return (
      <header className={s.hero}>
        <h1>{"Listed at 7:37\u00a0PM. On my site by 12:12\u00a0AM. First on Google in eight days."}</h1>
        <Race />
        <p className={s.lead}>{WHO}</p>
      </header>
    );
  }
  return (
    <header className={`${s.hero} ${s.heroPage}`}>
      <div>
        <h1>Eight days after I put this page up, it sat above the company selling the tickets.</h1>
        <p className={s.lead}>{WHO}</p>
      </div>
      <div className={s.marked}><Shot r={SERPS[0]} /></div>
    </header>
  );
}

export function CaseStudy({ opening = "page" }: { opening?: Opening }) {
  return (
    <div className={`${w.page} ${opening === "page" ? w.light : w.dark} ${archivo.variable} ${s.root} ${s[`t_${opening}`]}`}>
      <nav className={w.nav}>
        <Link href="/work" className={w.navLink}>← Work</Link>
        <a href="https://catscandance.com" target="_blank" rel="noopener" className={w.navLink}>See the site</a>
        <a href="#enquire" className={w.navCta}>Hire me</a>
      </nav>
      <main className={s.main}>
        <Hero opening={opening} />

        {opening !== "board" && (
          <section className={s.sec}>
            <h2>Seven searches where we sat above the big sites</h2>
            <Board />
          </section>
        )}
        <p className={s.src}>Google India on the morning of 23 December 2026, with personalised results switched off. Rankings move through the day and change with the wording, so try them yourself. On the full name of the Spacetech festival, Skillbox was first and we were second. The BookMyShow link was for a different Bangalore night.</p>

        {opening !== "clock" && (
          <section className={s.sec}>
            <h2>How one show got there</h2>
            <p className={s.p}>Spacetech Festival Arena, New Year&apos;s Eve in Bangalore. Skillbox sells the tickets.</p>
            <Race />
          </section>
        )}

        <section className={s.sec}>
          <h2>How fast each page got there</h2>
          <p className={s.p}>These are the days from our page going up to its first full day in the results, and where it averaged that day.</p>
          <ul className={s.speed}>
            {SPEED.map((x) => (
              <li key={x.n}><span>{x.n}</span><i style={{ width: `${(x.days / 9) * 100}%` }} /><b>{x.days} days</b><em>{x.at}</em></li>
            ))}
          </ul>
          <p className={s.src}>Google Search Console, read 23 December 2026. Part days are rounded up.</p>
        </section>

        <section className={s.sec}>
          <h2>The results, as Google showed them</h2>
          <div className={s.serps}>{SERPS.slice(opening === "page" ? 1 : 0).map((r) => <Shot key={r.q} r={r} />)}</div>
        </section>

        <section className={s.sec}>
          <h2>A 6 beating a 91</h2>
          <p className={s.p}>Ahrefs scores how strong a website is from 0 to 100, mostly by who links to it. Cats Can Dance is a 6. These are the sites it sat above, because it had the better page for that question.</p>
          <div className={s.bars}>
            {ABOVE.map((d) => <div key={d.n} className={d.on ? undefined : s.us}><span>{d.n}</span><i><u style={{ width: `${d.v}%` }} /></i><b>{d.v}</b></div>)}
          </div>
          <p className={s.src}>Ahrefs domain rating, 23 December 2026. All of them are still far bigger overall. I haven&apos;t found a search where we beat District yet, and that is next.</p>
        </section>

        <section className={s.sec}>
          <h2>What a month did</h2>
          <div className={s.month}>
            <p><s>{MONTH.shownA}</s><b>{MONTH.shownB}</b><span>times Google showed us in a week, mid November against mid December</span></p>
            <p><s>{MONTH.pageA}</s><b>{MONTH.pageB}+</b><span>searches where we averaged the first page, over the same two weeks</span></p>
            <p><b>{MONTH.top3}</b><span>searches in India where we averaged the top three, in the week to 21 December</span></p>
          </div>
          <p className={s.src}>Google Search Console, 15 to 21 November against 15 to 21 December 2026. Google lists 1,000 searches at most and December reached that limit, so the real counts are higher.</p>
        </section>

        <section className={s.sec}>
          <h2>What I did differently</h2>
          <ol className={s.moves}>{MOVES.map((m) => <li key={m.h}><h3>{m.h}</h3><p>{m.p}</p></li>)}</ol>
        </section>

        <section className={s.sec}>
          <h2>What people find when they get there</h2>
          <ul className={s.solves}>
            {SOLVES.map((x) => (
              <li key={x.img}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/work/ccd-case/now-${x.img}.jpg`} width={640} height={811} alt={x.alt} loading="lazy" />
                <div><h3>{x.h}</h3><p>{x.p}</p><a href={x.href} target="_blank" rel="noopener">{x.l}</a></div>
              </li>
            ))}
          </ul>
        </section>

        <section className={s.sec}>
          <h2>From the first commit to first place</h2>
          <ol className={s.log}>{LOG.map((e) => <li key={e.d}><b>{e.d}</b><div><h3>{e.h}</h3><p>{e.p}</p></div></li>)}</ol>
        </section>

        <section className={s.sec}>
          <h2>I threw out most of my own traffic</h2>
          <p className={s.p}>Our dashboard counted {VIEWS.all.toLocaleString("en-US")} page views in five days in December. {VIEWS.china.toLocaleString("en-US")} of them came from China, nearly all one page per visitor with nothing sending them there. That is a robot copying the site. I took it out of every number, started blocking it on 23 December, and now only count India. The rankings and search numbers here come from Google itself, so it was never in them.</p>
          <p className={s.src}>Vercel Web Analytics, 18 to 22 December 2026. Some of it still gets in from other countries, which is why I count only India.</p>
        </section>

        <section className={s.sec}>
          <h2>Who did what</h2>
          <p className={s.p}>All of these are me, done with AI tools I direct and check.</p>
          <ul className={s.parts}>{PARTS.map((p) => <li key={p}>{p}</li>)}</ul>
          <p className={s.p}>Satwik is my co-founder. Tarang joined in December and looks after bookings.</p>
          <a className={s.press} href="https://economictimes.indiatimes.com/industry/media/entertainment/fred-agains-india-tour-puts-indian-electronic-music-on-the-global-stage/articleshow/136890039.cms" target="_blank" rel="noopener"><b>The Economic Times</b><span>Quoted Satwik and me on Fred again..&apos;s India tour, 20 December 2026</span></a>
        </section>

        <section className={s.sec}>
          <h2>What I&apos;m working on now</h2>
          <ol className={s.moves}>{NOW.map((m) => <li key={m.h}><h3>{m.h}</h3><p>{m.p}</p></li>)}</ol>
        </section>

        <section className={s.sec} id="enquire">
          <h2>Who are you up against?</h2>
          <p className={s.p}>Tell me what you sell and who sits above you. It comes straight to my inbox and I reply myself.</p>
          <EnquiryForm source="case-ccd" needs={["Marketing and growth"]} />
        </section>
      </main>
    </div>
  );
}
