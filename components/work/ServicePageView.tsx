import Link from "next/link";
import { CASES, CLIENTS } from "@/lib/work";
import { QUOTES } from "@/lib/expertise";
import { SERVICE_PAGES, type ServicePage } from "@/lib/service-pages";
import { CaseBlock } from "./WorkPage";
import { EnquiryForm } from "./EnquiryForm";
import s from "./work.module.css";

const BASE = "https://paramminhas.com";

export function ServicePageView({ page }: { page: ServicePage }) {
  const url = `${BASE}/work/${page.slug}`;
  const cases = page.cases.map((n) => CASES.find((c) => c.name === n)).filter(Boolean) as typeof CASES;
  const others = SERVICE_PAGES.filter((p) => p.slug !== page.slug);
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": `${url}#service`,
      name: page.need,
      serviceType: page.need,
      url,
      description: page.description,
      provider: { "@id": `${BASE}/#person` },
      areaServed: ["India", "Worldwide"],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: page.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE },
        { "@type": "ListItem", position: 2, name: "Work", item: `${BASE}/work` },
        { "@type": "ListItem", position: 3, name: page.need, item: url },
      ],
    },
  ];

  return (
    <div className={`${s.page} ${s.dark} ${s.vc}`}>
      {ld.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <nav className={s.nav}>
        <Link href="/" className={s.navLink}>← Home</Link>
        <Link href="/work" className={s.navLink}>Work</Link>
        <Link href="/work/check" className={s.navLink}>Site check</Link>
        <a href="#enquire" className={s.navCta}>Talk to me</a>
      </nav>
      <main className={s.main}>
        <div className={s.splitTop}>
          <header className={s.hero}>
            <div className={s.kicker}>{page.kicker}</div>
            <h1 className={s.h1}>{page.h1}</h1>
            <p className={s.lead}>{page.lead}</p>
            <Link href="/work/check" className={s.checkLink}>Free: see what Google and WhatsApp show for your site →</Link>
          </header>
          <div className={s.splitForm} id="enquire">
            <EnquiryForm compact source={`service:${page.slug}`} needs={[page.need]} />
          </div>
        </div>

        <section className={s.section}>
          <h2 className={s.h2}>What you get</h2>
          <div className={s.services}>
            {page.what.map((w) => (
              <div key={w.name} className={s.service}>
                <div className={s.serviceName}>{w.name}</div>
                <p className={s.serviceLine}>{w.line}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={s.section}>
          <h2 className={s.h2}>Proof</h2>
          <div className={s.cases}>
            {cases.map((c, i) => (
              <CaseBlock key={c.name} c={c} i={i} />
            ))}
          </div>
        </section>

        {page.clients && (
          <section className={s.section}>
            <h2 className={s.h2}>Iterate clients</h2>
            <div className={s.clients}>
              {CLIENTS.map((c) => (
                <div key={c.name} className={s.client}>
                  <div className={s.clientName}>{c.name}</div>
                  <div className={s.clientField}>{c.field}</div>
                  <p className={s.clientResult}>{c.result}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className={s.section}>
          <h2 className={s.h2}>What others say</h2>
          <div className={s.press}>
            {QUOTES.map((q) => (
              <a key={q.url} href={q.url} target="_blank" rel="noopener" className={s.pressItem}>
                <span className={s.pressOutlet}>{q.source}</span>
                <span className={s.pressTitle}>&ldquo;{q.text}&rdquo;, {q.who}</span>
              </a>
            ))}
          </div>
          <Link href="/press" className={s.more}>All press →</Link>
        </section>

        <section className={s.section}>
          <h2 className={s.h2}>Questions</h2>
          <div className={s.earlier}>
            {page.faqs.map((f) => (
              <div key={f.q} className={s.earlierRow}>
                <h3 className={s.earlierName}>{f.q}</h3>
                <p className={s.earlierLine} style={{ margin: 0, lineHeight: 1.55 }}>{f.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={`${s.section} ${s.enquire}`}>
          <h2 className={s.h2}>Tell me what you&apos;re building</h2>
          <p className={s.enquireLead}>I reply to every message myself, usually within a day.</p>
          <EnquiryForm source={`service:${page.slug}:bottom`} needs={[page.need]} />
        </section>

        <section className={s.section}>
          <h2 className={s.h2}>Also</h2>
          <div className={s.clients}>
            {others.map((o) => (
              <Link key={o.slug} href={`/work/${o.slug}`} className={s.client} style={{ textDecoration: "none", color: "inherit" }}>
                <div className={s.clientName}>{o.need}</div>
                <p className={s.clientResult}>{o.h1}</p>
              </Link>
            ))}
            <Link href="/work" className={s.client} style={{ textDecoration: "none", color: "inherit" }}>
              <div className={s.clientName}>All my work</div>
              <p className={s.clientResult}>Every brand, site and client in one place.</p>
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
