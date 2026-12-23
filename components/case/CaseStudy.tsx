import Link from "next/link";
import { ABOVE, LOG, MONTH, MOVES, NOW, PARTS, SERPS, SOLVES, STATS, VIEWS, type Serp } from "@/lib/ccd-case";
import { EnquiryForm } from "@/components/work/EnquiryForm";
import w from "@/components/work/work.module.css";
import { Curve } from "./Curve";
import s from "./case.module.css";

const H1 = "A site I built on my own now outranks Skillbox, BookMyShow and Resident Advisor on some of India's music searches.";
const LEAD = "Cats Can Dance is a music company I co-founded with Satwik Harisenani in Bengaluru. Every part of the product is my work, from the idea to the build, with no agency, no engineers and no ad spend. This is how it went from nothing on Google to 925 clicks a week in under eight weeks.";

function Shot({ r, big }: { r: Serp; big?: boolean }) {
  return (
    <figure className={`${s.serp} ${big ? s.serpBig : ""}`}>
      <a href={`https://www.google.co.in/search?q=${encodeURIComponent(r.q)}&gl=in&pws=0`} target="_blank" rel="noopener" className={s.q}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>
        <span>{r.q}</span><small>Search it ↗</small>
      </a>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={r.img} width={r.w} height={r.h} alt={`Google India results for ${r.q}. ${r.line}`} />
      <figcaption>{r.line}</figcaption>
    </figure>
  );
}

const Stats = () => (
  <div className={s.stats}>{STATS.map((x) => <div key={x.n}><b>{x.n}</b><span>{x.l}</span></div>)}</div>
);

const Proof = () => (
  <section className={s.sec}>
    <h2>Four more, exactly as Google showed them</h2>
    <div className={s.serps}>{SERPS.slice(1).map((r) => <Shot key={r.q} r={r} />)}</div>
    <p className={s.src}>Google India on 23 December 2026, with personalised results switched off. Rankings move every day, so search them yourself. On the MRAK search District was above us with its Goa show, and the BookMyShow link was for a different Bangalore night.</p>
  </section>
);

const Above = () => (
  <section className={s.sec}>
    <h2>The sites we were above</h2>
    <p className={s.p}>Ahrefs scores how strong a website is from 0 to 100, mostly by who links to it. We are a 6. On each of these searches we sat above a site many times stronger, because we had the better page for that question.</p>
    <div className={s.bars}>
      {ABOVE.map((d) => <div key={d.n} className={d.on ? undefined : s.us}><span>{d.n}</span><i><u style={{ width: `${d.v}%` }} /></i><b>{d.v}</b>{d.on && <small>{d.on}</small>}</div>)}
    </div>
    <p className={s.src}>Ratings from Ahrefs, 23 December 2026. All of them are still far bigger than us overall, and I haven&apos;t found a search where we beat District yet.</p>
  </section>
);

const Climb = () => (
  <section className={s.sec}>
    <h2>From nothing to 925 clicks a week</h2>
    <Curve />
    <h3 className={s.h3}>The same week, one month apart</h3>
    <div className={s.month}>
      {MONTH.map((m) => (
        <div key={m.l}>
          <p>{m.l}</p>
          <span className={s.then}><i style={{ width: `${m.w * 100}%` }} /><b>{m.a}</b><em>15 to 21 Nov</em></span>
          <span className={s.now}><i /><b>{m.b}</b><em>15 to 21 Dec</em></span>
        </div>
      ))}
    </div>
    <p className={s.src}>Source: Google Search Console. Google lists 1,000 searches at most and December reached that limit, so the real first page number is higher than 728.</p>
  </section>
);

const Robots = () => {
  const p = (n: number) => `${(n / VIEWS.all) * 100}%`;
  return (
    <section className={s.sec}>
      <h2>I threw out most of my own traffic</h2>
      <p className={s.p}>In five days in December our dashboard counted 24,907 page views. When I split them by country, 14,618 came from China, nearly all of them one page per visitor with nothing sending them there. That is a robot copying the site. So I only count India, which left 2,595.</p>
      <div className={s.split} role="img" aria-label="24,907 page views counted, 2,595 from India kept">
        <span style={{ width: p(VIEWS.india) }} className={s.keep} /><span style={{ width: p(VIEWS.china) }} className={s.bot} /><span style={{ flex: 1 }} className={s.rest} />
      </div>
      <ul className={s.key}>
        <li><i className={s.keep} />India, the only part I count <b>2,595</b></li>
        <li><i className={s.bot} />China, mostly a robot <b>14,618</b></li>
        <li><i className={s.rest} />Everywhere else, left out too <b>7,694</b></li>
      </ul>
      <p className={s.p}>On 23 December we started blocking it. In the countries it mostly uses, a visit that looks like the robot now gets a page saying the data is available if you ask. Some of it still gets in from elsewhere, so I still count only India. Bots that collect pages to train AI have been told to stay out since November.</p>
      <p className={s.p}>Two separate counters agree on the people. Google counted 2,644 clicks from India in the three months to 21 December, almost all of them after 22 November. From 22 November to 21 December our own analytics counted 2,812 visitors from India arriving from Google.</p>
      <p className={s.src}>Sources: Vercel Web Analytics, 18 to 22 December 2026, and Google Search Console.</p>
    </section>
  );
};

const How = () => (
  <section className={s.sec}>
    <h2>What I did differently</h2>
    <ol className={s.moves}>{MOVES.map((m) => <li key={m.h}><h3>{m.h}</h3><p>{m.p}</p></li>)}</ol>
  </section>
);

const Who = () => (
  <section className={s.sec}>
    <h2>Who did what</h2>
    <p className={s.p}>All of these are me, done with AI tools I direct and check.</p>
    <ul className={s.parts}>{PARTS.map((p) => <li key={p}>{p}</li>)}</ul>
    <p className={s.p}>Satwik is my co-founder. Tarang joined in December and looks after bookings.</p>
    <p className={s.p}>It is still early. Google shows us far more often than people pick us, and on the biggest tours we are around ninth. That is what I am working on now.</p>
    <a className={s.press} href="https://economictimes.indiatimes.com/industry/media/entertainment/fred-agains-india-tour-puts-indian-electronic-music-on-the-global-stage/articleshow/136890039.cms" target="_blank" rel="noopener"><b>The Economic Times</b><span>Quoted Satwik and me on Fred again..&apos;s India tour, 20 December 2026 ↗</span></a>
  </section>
);

const Solves = () => (
  <section className={s.sec}>
    <h2>What it solves</h2>
    <p className={s.p}>Ranking is only useful if the page helps the person who lands on it. These are the problems I picked and what is live for each one.</p>
    <ul className={s.solves}>
      {SOLVES.map((x) => (
        <li key={x.img}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/work/ccd-case/now-${x.img}.jpg`} width={640} height={811} alt={x.alt} loading="lazy" />
          <div><h3>{x.h}</h3><p>{x.p}</p><a href={x.href} target="_blank" rel="noopener">{x.l} ↗</a></div>
        </li>
      ))}
    </ul>
    <h3 className={s.h3}>What I&apos;m working on now</h3>
    <ol className={s.moves}>{NOW.map((m) => <li key={m.h}><h3>{m.h}</h3><p>{m.p}</p></li>)}</ol>
    <p className={s.src}>Screens from catscandance.com on 23 December 2026.</p>
  </section>
);

const Log = () => (
  <section className={s.sec}>
    <h2>Day by day</h2>
    <ol className={s.log}>
      {LOG.map((e) => (
        <li key={e.d}>
          <div className={s.logD}><b>{e.d}</b>{e.n && <span>{e.n}</span>}</div>
          <div><h3>{e.h}</h3><p>{e.p}</p></div>
        </li>
      ))}
    </ol>
  </section>
);

export function CaseStudy() {
  const head = (
    <header className={s.head}>
      <div className={s.kicker}>Case study · Cats Can Dance · 30 Oct to 23 Dec 2026</div>
      <h1>{H1}</h1>
      <p>{LEAD}</p>
    </header>
  );
  return (
    <div className={`${w.page} ${w.dark} ${s.root}`}>
      <nav className={w.nav}>
        <Link href="/work" className={w.navLink}>← Work</Link>
        <a href="https://catscandance.com" target="_blank" rel="noopener" className={w.navLink}>See the site</a>
        <a href="#enquire" className={w.navCta}>Hire me</a>
      </nav>
      <main className={s.main}>
        <div className={s.duo}>{head}<Shot r={SERPS[0]} big /></div>
        <Stats />
        <Proof />
        <Above />
        <Climb />
        <Solves />
        <Log />
        <Robots />
        <How />
        <Who />
        <section className={s.sec} id="enquire">
          <h2>Want this for your brand?</h2>
          <p className={s.p}>Tell me what you sell and who you are up against. It comes straight to my inbox and I reply myself.</p>
          <EnquiryForm source="case-ccd" needs={["Marketing and growth"]} />
        </section>
      </main>
    </div>
  );
}
