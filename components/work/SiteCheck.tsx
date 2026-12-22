"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Check, Report, Status } from "@/lib/sitecheck";
import { EnquiryForm } from "./EnquiryForm";
import w from "./work.module.css";
import s from "./check.module.css";

const STEPS = ["Opening your page", "Reading what Google shows", "Reading what AI assistants see", "Opening the other pages in your menu", "Checking your share card", "Checking your email and domain records", "Writing your fixes"];
const GROUPS = ["First look", "Google", "AI answers", "Sharing", "Getting in touch", "Trust"] as const;
const COMPARE = ["speed", "title", "desc", "pages", "aibots", "aitext", "brand", "og", "ld", "contact", "mail"];
const ERRORS: Record<string, string> = {
  bad_url: "That doesn't look like a public website address.",
  timeout: "The site took too long to answer. Try again in a minute.",
  unreachable: "We couldn't reach that site. Check the address and try again.",
  slow_down: "That's a lot of checks. Give it a few minutes.",
  no_url: "Type your website address first.",
  blocked: "This site blocks automated visitors, so we can't read it fairly. Big shops often do. No score is better than a wrong one.",
  empty: "The site sent back an empty page, so there's nothing to score.",
};

function verdict(n: number) {
  if (n >= 85) return "Strong. A few small fixes and you're ahead of most sites in your space.";
  if (n >= 65) return "Decent, but customers and Google are missing things that cost you enquiries.";
  if (n >= 45) return "Leaking customers. The basics below are quick to fix and make a real difference.";
  return "Most visitors leave before they understand what you do. This is very fixable.";
}

const rank: Record<Status, number> = { fail: 0, warn: 1, pass: 2 };

function StoryNote({ ids, report, all }: { ids: string[]; report: Report; all?: boolean }) {
  const list = ids.map((id) => report.checks.find((c) => c.id === id)).filter((c): c is Check => !!c && c.weight > 0);
  const show = all ? list : list.filter((c) => c.status !== "pass");
  if (!show.length) return <div className={s.storyOk}>Looks right here.</div>;
  return (
    <div className={s.storyNotes}>
      {show.map((c) => (
        <div key={c.id} className={s.storyNote}>
          <span className={`${s.dot} ${s[c.status]}`} />
          <span><b>{c.label}.</b> {c.detail}</span>
        </div>
      ))}
    </div>
  );
}

function vsLine(a: Report, b: Report) {
  const r: Record<Status, number> = { fail: 0, warn: 1, pass: 2 };
  let ahead = 0;
  let behind = 0;
  for (const id of COMPARE) {
    const x = a.checks.find((c) => c.id === id);
    const y = b.checks.find((c) => c.id === id);
    if (!x || !y) continue;
    if (r[x.status] > r[y.status]) ahead++;
    if (r[x.status] < r[y.status]) behind++;
  }
  if (!ahead && !behind) return `Level on all ${COMPARE.length}. The fixes above are how you pull ahead.`;
  return `You're ahead on ${ahead} and behind on ${behind}.${behind ? " Fix those first and you overtake them." : ""}`;
}


export function SiteCheck({ initialUrl = "" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [state, setState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [step, setStep] = useState(0);
  const [report, setReport] = useState<Report | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [tagsCopied, setTagsCopied] = useState(false);
  const [rival, setRival] = useState("");
  const [rivalState, setRivalState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [rivalReport, setRivalReport] = useState<Report | null>(null);
  const [rivalErr, setRivalErr] = useState("");

  async function runRival() {
    if (!rival.trim()) return;
    setRivalState("running");
    setRivalErr("");
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: rival }) });
      const data = await res.json().catch(() => ({}));
      if (!data.ok) throw new Error(data.error || "unreachable");
      setRivalReport(data.report);
      setRivalState("done");
    } catch (e) {
      const m = (e as Error).message;
      setRivalErr(ERRORS[m] || ERRORS.unreachable);
      setRivalState("error");
    }
  }

  async function copyTags(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setTagsCopied(true);
      setTimeout(() => setTagsCopied(false), 1800);
    } catch {}
  }
  const resultRef = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  async function run(target = url) {
    if (!target.trim()) return;
    setState("running");
    setErr("");
    setReport(null);
    setStep(0);
    const timer = setInterval(() => setStep((x) => Math.min(x + 1, STEPS.length - 1)), 1100);
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url: target }) });
      const data = await res.json().catch(() => ({}));
      if (!data.ok) throw new Error(data.error || "unreachable");
      setReport(data.report);
      setState("done");
      const q = new URL(window.location.href);
      q.searchParams.set("url", data.report.host);
      window.history.replaceState(null, "", q.toString());
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    } catch (e) {
      const m = (e as Error).message;
      setErr(ERRORS[m] || (m.startsWith("status_") ? `The site answered with an error (${m.slice(7)}).` : ERRORS.unreachable));
      setState("error");
    } finally {
      clearInterval(timer);
    }
  }

  useEffect(() => {
    if (initialUrl && !ran.current) {
      ran.current = true;
      run(initialUrl);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialUrl]);

  async function share() {
    const link = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: "Free site check", url: link });
      else {
        await navigator.clipboard.writeText(link);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }
    } catch {}
  }

  const fixes = report ? report.checks.filter((c) => c.status !== "pass" && c.weight > 0).sort((a, b) => rank[a.status] - rank[b.status] || b.weight - a.weight) : [];

  return (
    <div className={`${w.page} ${w.dark}`}>
      <nav className={w.nav}>
        <Link href="/" className={w.navLink}>← Param Quest</Link>
        <Link href="/work" className={w.navLink}>Work</Link>
        <Link href="/press" className={w.navLink}>Press</Link>
        <a href="#fix" className={w.navCta}>Fix it</a>
      </nav>
      <main className={w.main}>
        <header className={s.top}>
          <div className={w.kicker}>Free site check · 20 seconds</div>
          <h1 className={w.h1}>How does your site look to a customer?</h1>
          <p className={w.lead}>
            Paste your website. You&apos;ll see what a customer sees on Google, on ChatGPT, across your pages, on WhatsApp and in their inbox, with the fixes written for you.
          </p>
          <form
            className={s.bar}
            onSubmit={(e) => {
              e.preventDefault();
              run();
            }}
          >
            <input
              className={s.url}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="yourbrand.com"
              inputMode="url"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-label="Your website"
            />
            <button className={s.go} disabled={state === "running"}>
              {state === "running" ? "Checking" : "Check my site"}
            </button>
          </form>
          {state === "running" && (
            <ol className={s.steps} aria-live="polite">
              {STEPS.map((t, i) => (
                <li key={t} className={i < step ? s.stepDone : i === step ? s.stepNow : s.stepNext}>
                  <span className={s.stepDot} />
                  {t}
                </li>
              ))}
            </ol>
          )}
          {state === "error" && <p className={s.err}>{err}</p>}
        </header>

        {report && (
          <div ref={resultRef} className={s.result}>
            <section className={s.scoreRow}>
              <div className={s.ring} style={{ ["--p" as string]: report.score } as React.CSSProperties} aria-label={`Score ${report.score} out of 100`}>
                <span className={s.ringN}>{report.score}</span>
                <span className={s.ringOf}>/100</span>
              </div>
              <div>
                <div className={s.host}>{report.host}</div>
                <p className={s.verdict}>{verdict(report.score)}</p>
                {report.rank && report.rank.sites >= 10 && report.rank.betterThan !== null && (
                  <>
                    <p className={s.rankLine}>{report.rank.betterThan >= 100 ? `Top of the ${report.rank.sites} sites checked so far` : `Better than ${report.rank.betterThan}% of the ${report.rank.sites} sites checked so far`}</p>
                    <div className={s.rankBar} aria-hidden><span style={{ width: `${Math.max(report.rank.betterThan, 3)}%` }} /></div>
                  </>
                )}
                <button type="button" className={s.share} onClick={share}>
                  {copied ? "Link copied" : "Share this result"}
                </button>
              </div>
            </section>

            {report.trust.since && (
              <div className={s.chips}>
                <span className={s.chip}>Online since {report.trust.since.slice(0, 4)}</span>
                {report.trust.domainExpires && <span className={s.chip}>Domain renews {report.trust.domainExpires.slice(0, 4)}</span>}
                <span className={s.chip}>{report.checks.find((c) => c.id === "mail")?.status === "pass" ? "Email set up to reach inboxes" : "Email may land in spam"}</span>
              </div>
            )}

            <section className={w.section}>
              <h2 className={w.h2}>Through a customer&apos;s eyes</h2>
              <ol className={s.story}>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>1</span>They search for you on Google</div>
                  <div className={s.google}>
                    <div className={s.gUrl}>{report.snippet.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
                    <div className={s.gTitle}>{report.snippet.title}</div>
                    <div className={s.gDesc}>{report.snippet.description || <span className={s.gMissing}>No description. Google picks a random line from your page.</span>}</div>
                  </div>
                  <StoryNote ids={["title", "desc"]} report={report} />
                </li>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>2</span>They tap and land on your page</div>
                  <StoryNote ids={["speed", "mobile", "words"]} report={report} all />
                </li>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>3</span>They send your link on WhatsApp</div>
                  <div className={s.wa}>
                    {report.share.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={report.share.image} alt="" className={s.waImg} referrerPolicy="no-referrer" />
                    ) : (
                      <div className={s.waNoImg}>No picture</div>
                    )}
                    <div className={s.waBody}>
                      <div className={s.waTitle}>{report.share.title}</div>
                      <div className={s.waDesc}>{report.share.description}</div>
                      <div className={s.waHost}>{report.host}</div>
                    </div>
                  </div>
                  <StoryNote ids={["og"]} report={report} />
                </li>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>4</span>They ask ChatGPT about you</div>
                  <div className={s.aiBox}>
                    <div className={s.aiTop}><span>What an AI assistant reads</span><span>{report.ai.words.toLocaleString("en-IN")} words</span></div>
                    {report.ai.excerpt ? <div className={s.aiText}>{report.ai.excerpt}</div> : <div className={s.aiEmpty}>Nothing. Your words only appear after JavaScript runs.</div>}
                  </div>
                  <div className={s.bots}>
                    {report.ai.bots.map((b) => (
                      <span key={b.name} className={s.bot}>
                        <span className={`${s.dot} ${s[b.allowed === false ? "fail" : b.allowed === null ? "warn" : "pass"]}`} />
                        {b.name} {b.allowed === false ? "blocked" : b.allowed === null ? "unknown" : "allowed"}
                      </span>
                    ))}
                  </div>
                  <StoryNote ids={["aitext", "brand"]} report={report} all />
                  {report.checks.some((c) => c.id === "aibots" && c.status !== "pass" && c.weight > 0) && <StoryNote ids={["aibots"]} report={report} />}
                </li>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>5</span>They look around your site</div>
                  {report.pages.length > 0 ? (
                    <div className={s.pagesList}>
                      {report.pages.map((p) => {
                        const st: Status = p.status === null ? "warn" : !p.status || p.status >= 400 ? "fail" : !p.title ? "warn" : "pass";
                        return (
                          <div key={p.path} className={s.pageRow}>
                            <span className={`${s.dot} ${s[st]}`} />
                            <span className={s.pagePath}>{p.path}</span>
                            <span className={s.pageTitle}>{p.status === null ? "Turned our checker away" : !p.status || p.status >= 400 ? `Doesn't open${p.status ? ` (${p.status})` : ""}` : p.title || "No title"}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                  <StoryNote ids={["pages"]} report={report} all />
                </li>
                <li className={s.storyStep}>
                  <div className={s.storyHead}><span className={s.storyN}>6</span>They try to reach you, and you write back</div>
                  <StoryNote ids={["contact", "mail"]} report={report} all />
                </li>
              </ol>
            </section>

            {report.suggest && (
              <section className={w.section}>
                <h2 className={w.h2}>We wrote the fix for you</h2>
                <p className={s.sub}>Drawn from your own page. Paste it into your site&apos;s head, or send it to whoever runs your site.</p>
                <div className={s.google}>
                  <div className={s.gUrl}>{report.snippet.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
                  <div className={s.gTitle}>{report.suggest.title}</div>
                  <div className={s.gDesc}>{report.suggest.description}</div>
                </div>
                <pre className={s.code}>{report.suggest.tags}</pre>
                <button type="button" className={s.copyBtn} onClick={() => copyTags(report.suggest!.tags)}>
                  {tagsCopied ? "Copied" : "Copy the code"}
                </button>
              </section>
            )}

            {fixes.length > 0 && (
              <section className={w.section}>
                <h2 className={w.h2}>Fix these first</h2>
                <ol className={s.fixes}>
                  {fixes.slice(0, 5).map((c) => (
                    <li key={c.id} className={s.fix}>
                      <span className={`${s.dot} ${s[c.status]}`} />
                      <div>
                        <div className={s.fixLabel}>{c.label}</div>
                        <div className={s.fixDetail}>{c.detail}</div>
                        {c.fix && <div className={s.fixHow}>{c.fix}</div>}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section className={w.section}>
              <h2 className={w.h2}>How do you compare?</h2>
              <p className={s.sub}>Put in a competitor and see both sites side by side.</p>
              <form className={s.bar} onSubmit={(e) => { e.preventDefault(); runRival(); }}>
                <input className={s.url} value={rival} onChange={(e) => setRival(e.target.value)} placeholder="competitor.com" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-label="Competitor website" />
                <button className={s.go} disabled={rivalState === "running"}>{rivalState === "running" ? "Checking" : "Compare"}</button>
              </form>
              {rivalState === "error" && <p className={s.err}>{rivalErr}</p>}
              {rivalReport && (
                <div className={s.vs}>
                  <div className={s.vsHead}>
                    <span />
                    <span className={s.vsName}>{report.host}<b>{report.score}</b></span>
                    <span className={s.vsName}>{rivalReport.host}<b>{rivalReport.score}</b></span>
                  </div>
                  {COMPARE.map((id) => {
                    const a = report.checks.find((c) => c.id === id);
                    const b = rivalReport.checks.find((c) => c.id === id);
                    if (!a || !b) return null;
                    return (
                      <div key={id} className={s.vsRow}>
                        <span className={s.vsLabel}>{a.label}</span>
                        <span className={`${s.dot} ${s[a.status]}`} aria-label={a.status} />
                        <span className={`${s.dot} ${s[b.status]}`} aria-label={b.status} />
                      </div>
                    );
                  })}
                  <p className={s.sub}>{vsLine(report, rivalReport)}</p>
                </div>
              )}
            </section>

            <section className={w.section}>
              <h2 className={w.h2}>Everything we checked</h2>
              <div className={s.groups}>
                {GROUPS.map((g) => {
                  const list = report.checks.filter((c) => c.group === g);
                  return (
                    <div key={g} className={s.group}>
                      <div className={s.groupName}>{g}</div>
                      {list.map((c: Check) => (
                        <div key={c.id} className={s.line}>
                          <span className={`${s.dot} ${s[c.status]}`} />
                          <span className={s.lineLabel}>{c.label}</span>
                          <span className={s.lineDetail}>{c.detail}</span>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </section>

            <section className={`${w.section} ${s.fixIt}`} id="fix">
              <h2 className={w.h2}>Want me to fix it?</h2>
              <p className={w.enquireLead}>
                I&apos;m Param, co-founder of Cats Can Dance. I build brands and sites for founders alongside it. Send this and I&apos;ll reply with what I&apos;d change first.
              </p>
              <div className={w.splitForm}>
                <EnquiryForm
                  key={report.url}
                  compact
                  source={`check:${report.host}`}
                  company={report.url}
                  needs={["Websites"]}
                  message={`Site check score ${report.score}/100. Top fixes: ${fixes.slice(0, 3).map((f) => f.label.toLowerCase()).join(", ") || "none"}.`}
                />
              </div>
              <button type="button" className={s.again} onClick={() => { setUrl(""); setReport(null); setState("idle"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
                Check another site
              </button>
            </section>
          </div>
        )}

        {!report && (
          <section className={w.section} id="fix">
            <h2 className={w.h2}>What it looks at</h2>
            <div className={s.groups}>
              {[
                ["First look", "Speed, phones, and whether your words are readable without JavaScript."],
                ["Google", "Your title and description on Google, structured data, sitemap, indexing, and up to five more pages from your menu."],
                ["AI answers", "What ChatGPT, Perplexity and Google's AI read on your page, whether they're let in, and whether they know you as a brand."],
                ["Sharing", "The card people see when your link is sent on WhatsApp, LinkedIn or X."],
                ["Getting in touch", "Whether a customer can actually reach you, and whether you measure it."],
                ["Trust", "Whether your emails reach inboxes (SPF, DKIM, DMARC), and whether your domain or certificate is about to expire."],
              ].map(([g, d]) => (
                <div key={g} className={s.group}>
                  <div className={s.groupName}>{g}</div>
                  <div className={s.lineDetail}>{d}</div>
                </div>
              ))}
            </div>
            <p className={s.note}>
              Built by Param Minhas. We keep only the site address and its score, so results can be ranked. Nothing about you is stored unless you send a message. <Link href="/work">See my work</Link>
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
