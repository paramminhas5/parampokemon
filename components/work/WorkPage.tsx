import Link from "next/link";
import LoopVideo from "./LoopVideo";
import { CASES, EARLIER, MORE, SERVICES, type Case } from "@/lib/work";
import { PRESS_ARTICLES } from "@/lib/press";
import { EnquiryForm } from "./EnquiryForm";
import s from "./work.module.css";

type WorkVariant = "a" | "b" | "c";

const SLUG: Record<string, string> = { brand: "brand-building", marketing: "marketing", websites: "websites", cmo: "fractional-cmo" };

const STATS = [
  ["15+", "years building"],
  ["$6M+", "GMV at SoleSearch"],
  ["350K+", "community built"],
  ["2013", "first AI chatbot"],
];

function Hero({ v }: { v: WorkVariant }) {
  return (
    <header className={s.hero}>
      <div className={s.kicker}>Param Minhas · Bengaluru · works worldwide</div>
      <h1 className={s.h1}>
        {v === "c" ? "Tell me what you're building." : "Brands, marketing and websites that get chosen."}
      </h1>
      <p className={s.lead}>
        I co-founded Cats Can Dance, the platform for India&apos;s independent music scene, and I&apos;ve spent 15 years building brands from zero,
        including SoleSearch ($6M+ in sales), Hab Housing and AI agents before they had a name. Alongside CCD I take on a few brand, marketing, website and fractional CMO projects at a time.
      </p>
      {v !== "c" && (
        <div className={s.heroCtas}>
          <a href="#enquire" className={s.cta}>Start a project</a>
          <a href="#work" className={s.ctaGhost}>See the work</a>
        </div>
      )}
      <Link href="/work/check" className={s.checkLink}>Free: see what Google and WhatsApp show for your site →</Link>
      <div className={s.stats}>
        {STATS.map(([n, l]) => (
          <div key={l} className={s.stat}>
            <div className={s.statN}>{n}</div>
            <div className={s.statL}>{l}</div>
          </div>
        ))}
      </div>
    </header>
  );
}

function Services() {
  return (
    <section className={s.section} id="services">
      <h2 className={s.h2}>What I do</h2>
      <div className={s.services}>
        {SERVICES.map((x) => (
          <a key={x.id} href={`/work/${SLUG[x.id] || ""}`} className={s.service}>
            <div className={s.serviceName}>{x.name}</div>
            <p className={s.serviceLine}>{x.line}</p>
            <ul className={s.serviceList}>
              {x.includes.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </a>
        ))}
      </div>
    </section>
  );
}

function TextCase({ c, i }: { c: Case; i: number }) {
  return (
    <article className={s.case} id={`case-${i}`}>
      <div className={s.caseHead}>
        <span className={s.caseIndex}>{String(i + 1).padStart(2, "0")}</span>
        <div>
          <h3 className={s.caseName}>{c.name}</h3>
          <div className={s.caseRole}>{c.role} · {c.years}</div>
        </div>
      </div>
      <p className={s.caseTagline}>{c.tagline}</p>
      <div className={s.metrics}>
        {c.metrics.map((m) => (
          <div key={m.l} className={s.metric}>
            <div className={s.metricN}>{m.n}</div>
            <div className={s.metricL}>{m.l}</div>
          </div>
        ))}
      </div>
      <ul className={s.did}>
        {c.did.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {c.url && (
        <a href={c.url} target="_blank" rel="noopener" className={s.caseLink}>{c.urlLabel || c.url} ↗</a>
      )}
    </article>
  );
}

export function CaseBlock({ c, i }: { c: Case; i: number }) {
  const [big, ...rest] = c.pics;
  if (!big) return <TextCase c={c} i={i} />;
  return (
    <article className={s.case} id={`case-${i}`}>
      <div className={s.caseHead}>
        <span className={s.caseIndex}>{String(i + 1).padStart(2, "0")}</span>
        <div>
          <h3 className={s.caseName}>{c.name}</h3>
          <div className={s.caseRole}>{c.role} · {c.years}</div>
        </div>
      </div>
      <p className={s.caseTagline}>{c.tagline}</p>
      <div className={rest.length === 1 ? s.caseDuo : undefined}>
        <figure className={s.caseBig}>
          {big.loop ? (
            <LoopVideo className={s.caseLoop} src={big.loop} poster={big.src} label={big.alt} />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={big.src} alt={big.alt} loading={i === 0 ? "eager" : "lazy"} />
          )}
          {big.credit && (
            <figcaption>
              {big.loop ? "" : big.credit === "SlideShare" ? "Deck: " : "Photo: "}{big.href ? <a href={big.href} target="_blank" rel="noopener">{big.credit}</a> : big.credit}
            </figcaption>
          )}
        </figure>
        {rest.length > 0 && (
          <div className={rest.length === 1 ? s.duoSide : `${s.caseThumbs} ${rest.some((p) => p.tall) ? s.caseThumbsTall : ""}`}>
            {rest.map((p) => (
              <figure key={p.src} className={`${s.caseThumb} ${p.video ? s.caseVideo : ""}`}>
                {p.video && p.href ? (
                  <a href={p.href} target="_blank" rel="noopener" aria-label={p.alt}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt={p.alt} loading="lazy" />
                    <span className={s.playDot} aria-hidden="true">▶</span>
                  </a>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={p.src} alt={p.alt} loading="lazy" />
                )}
                {p.credit && (
                  <figcaption>{p.href ? <a href={p.href} target="_blank" rel="noopener">{p.credit}</a> : p.credit}</figcaption>
                )}
              </figure>
            ))}
          </div>
        )}
      </div>
      <div className={s.metrics}>
        {c.metrics.map((m) => (
          <div key={m.l} className={s.metric}>
            <div className={s.metricN}>{m.n}</div>
            <div className={s.metricL}>{m.l}</div>
          </div>
        ))}
      </div>
      {c.study && <Link href={c.study} className={s.study}>Read the case study →</Link>}
      {c.timeline && c.timeline.length > 0 && (
        <ol className={s.timeline}>
          {c.timeline.map((t) => (
            <li key={t.y}>
              <span className={s.tlYear}>{t.y}</span>
              <span className={s.tlText}>{t.t}</span>
            </li>
          ))}
        </ol>
      )}
      <ul className={s.did}>
        {c.did.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {c.press && c.press.length > 0 && (
        <div className={s.casePress}>
          <span className={s.casePressLabel}>Covered by</span>
          {c.press.map((p) => (
            <a key={p.url} href={p.url} target="_blank" rel="noopener" className={s.pressChip}>{p.outlet}</a>
          ))}
        </div>
      )}
      {c.url && (
        <a href={c.url} target="_blank" rel="noopener" className={s.caseLink}>{c.urlLabel || c.url} ↗</a>
      )}
    </article>
  );
}

function Built() {
  return (
    <section className={s.section} id="work">
      <h2 className={s.h2}>Selected work</h2>
      <div className={s.cases}>
        {CASES.map((c, i) => (
          <CaseBlock key={c.name} c={c} i={i} />
        ))}
      </div>
      <div className={s.moreGrid}>
        {MORE.map((m) => (
          <a key={m.name} href={m.url} className={s.moreItem}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {m.shot && <img src={m.shot} alt={`${m.name}`} loading="lazy" />}
            <div className={s.moreBody}>
              <div className={s.moreName}>{m.name}</div>
              <div className={s.moreLine}>{m.line}</div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function Press() {
  return (
    <section className={s.section} id="press">
      <h2 className={s.h2}>In the press</h2>
      <div className={s.press}>
        {PRESS_ARTICLES.map((a) => (
          <a key={a.url + a.title} href={a.url} target="_blank" rel="noopener" className={s.pressItem}>
            <span className={s.pressOutlet}>{a.outlet}</span>
            <span className={s.pressTitle}>{a.title}</span>
            <span className={s.pressDate}>{a.date.slice(0, 4)}</span>
          </a>
        ))}
      </div>
      <Link href="/press" className={s.more}>All press →</Link>
    </section>
  );
}

function Earlier() {
  return (
    <section className={s.section} id="earlier">
      <h2 className={s.h2}>Before that</h2>
      <div className={s.earlier}>
        {EARLIER.map((e) => (
          <div key={e.name} className={s.earlierRow}>
            <span className={s.earlierName}>{e.name}</span>
            <span className={s.earlierRole}>{e.role} · {e.years}</span>
            <span className={s.earlierLine}>{e.line}</span>
          </div>
        ))}
      </div>
      <Link href="/resume" className={s.more}>Full CV →</Link>
    </section>
  );
}

export function WorkPage() {
  return (
    <div className={`${s.page} ${s.dark} ${s.vc}`}>
      <nav className={s.nav}>
        <Link href="/" className={s.navLink}>← Param Quest</Link>
        <a href="#work" className={s.navLink}>Work</a>
        <Link href="/press" className={s.navLink}>Press</Link>
        <a href="#enquire" className={s.navCta}>Hire me</a>
      </nav>
      <main className={s.main}>
        <div className={s.splitTop}>
          <Hero v="c" />
          <div className={s.splitForm} id="enquire">
            <EnquiryForm compact source="work-top" />
          </div>
        </div>
        <Services />
        <Built />
        <Press />
        <Earlier />
        <section className={`${s.section} ${s.enquire}`}>
          <h2 className={s.h2}>Start a project</h2>
          <p className={s.enquireLead}>Tell me what you need. It comes straight to my inbox and I reply myself.</p>
          <EnquiryForm source="work-bottom" />
        </section>
      </main>
    </div>
  );
}
