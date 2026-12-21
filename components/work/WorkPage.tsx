import Link from "next/link";
import { BUILT, CLIENTS, EARLIER, SERVICES } from "@/lib/work";
import { PRESS_ARTICLES } from "@/lib/press";
import { EnquiryForm } from "./EnquiryForm";
import s from "./work.module.css";

export type WorkVariant = "a" | "b" | "c";

const STATS = [
  ["15+", "years building"],
  ["$6M+", "GMV at SoleSearch"],
  ["350K+", "community built"],
  ["7", "Iterate clients"],
];

function Hero({ v }: { v: WorkVariant }) {
  return (
    <header className={s.hero}>
      <div className={s.kicker}>Param Minhas · Bengaluru · works worldwide</div>
      <h1 className={s.h1}>
        {v === "c" ? "Tell me what you're building." : "Brands, marketing and websites that get chosen."}
      </h1>
      <p className={s.lead}>
        I&apos;ve spent 15 years building brands from zero: SoleSearch to $6M+ in sales, Cats Can Dance, and Iterate,
        an AI-native marketing studio. I take on a few brand, marketing, website and fractional CMO projects at a time.
      </p>
      {v !== "c" && (
        <div className={s.heroCtas}>
          <a href="#enquire" className={s.cta}>Start a project</a>
          <a href="#work" className={s.ctaGhost}>See the work</a>
        </div>
      )}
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
          <a key={x.id} href="#enquire" className={s.service}>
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

function Built() {
  return (
    <section className={s.section} id="work">
      <h2 className={s.h2}>Things I&apos;ve built</h2>
      <div className={s.projects}>
        {BUILT.map((p) => (
          <a key={p.name} href={p.url} target="_blank" rel="noopener" className={s.project}>
            {p.shot ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.shot} alt={`${p.name} website`} className={s.shot} loading="lazy" />
            ) : (
              <div className={s.shotText}>{p.name}</div>
            )}
            <div className={s.projectBody}>
              <div className={s.projectTop}>
                <span className={s.projectName}>{p.name}</span>
                <span className={s.projectYears}>{p.years}</span>
              </div>
              <div className={s.projectRole}>{p.role}</div>
              <p className={s.projectWhat}>{p.what}</p>
              <div className={s.nums}>
                {p.numbers.map((n) => (
                  <span key={n} className={s.num}>{n}</span>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function Clients() {
  return (
    <section className={s.section} id="clients">
      <h2 className={s.h2}>Clients through Iterate</h2>
      <div className={s.clients}>
        {CLIENTS.map((c) => (
          <div key={c.name} className={s.client}>
            <div className={s.clientName}>{c.name}</div>
            <div className={s.clientField}>{c.field}</div>
            <p className={s.clientResult}>{c.result}</p>
          </div>
        ))}
      </div>
      <a href="https://www.hyperiterate.com/work" target="_blank" rel="noopener" className={s.more}>
        Case studies on hyperiterate.com ↗
      </a>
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

function Enquire({ compact }: { compact?: boolean }) {
  return (
    <section className={`${s.section} ${s.enquire}`} id="enquire">
      <h2 className={s.h2}>Start a project</h2>
      <p className={s.enquireLead}>Tell me what you need. It comes straight to my inbox and I reply myself.</p>
      <EnquiryForm compact={compact} />
    </section>
  );
}

export function WorkPage({ variant = "a" }: { variant?: WorkVariant }) {
  const theme = variant === "a" ? s.dark : variant === "b" ? s.light : s.dark;
  return (
    <div className={`${s.page} ${theme} ${variant === "c" ? s.vc : ""}`}>
      <nav className={s.nav}>
        <Link href="/" className={s.navLink}>← Param Quest</Link>
        <Link href="/about" className={s.navLink}>About</Link>
        <Link href="/press" className={s.navLink}>Press</Link>
        <a href="#enquire" className={s.navCta}>Hire me</a>
      </nav>
      <main className={s.main}>
        {variant === "a" && (
          <>
            <Hero v="a" />
            <Built />
            <Clients />
            <Services />
            <Press />
            <Earlier />
            <Enquire />
          </>
        )}
        {variant === "b" && (
          <>
            <Hero v="b" />
            <Services />
            <Clients />
            <Built />
            <Press />
            <Earlier />
            <Enquire />
          </>
        )}
        {variant === "c" && (
          <>
            <div className={s.splitTop}>
              <Hero v="c" />
              <div className={s.splitForm} id="enquire">
                <EnquiryForm compact source="work-top" />
              </div>
            </div>
            <Services />
            <Built />
            <Clients />
            <Press />
            <Earlier />
          </>
        )}
      </main>
    </div>
  );
}
