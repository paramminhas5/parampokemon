"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { Check, Report, Status } from "@/lib/sitecheck";
import { EnquiryForm } from "./EnquiryForm";
import w from "./work.module.css";
import s from "./check.module.css";

const STEPS = ["Opening your page", "Reading what Google shows", "Checking your share card", "Looking for a way to reach you"];
const GROUPS = ["First look", "Google", "Sharing", "Getting in touch"] as const;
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

export function SiteCheck({ initialUrl = "" }: { initialUrl?: string }) {
  const [url, setUrl] = useState(initialUrl);
  const [state, setState] = useState<"idle" | "running" | "done" | "error">("idle");
  const [step, setStep] = useState(0);
  const [report, setReport] = useState<Report | null>(null);
  const [err, setErr] = useState("");
  const [copied, setCopied] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const ran = useRef(false);

  async function run(target = url) {
    if (!target.trim()) return;
    setState("running");
    setErr("");
    setReport(null);
    setStep(0);
    const timer = setInterval(() => setStep((x) => Math.min(x + 1, STEPS.length - 1)), 1400);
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
            Paste your website. You&apos;ll see what Google, WhatsApp and a first-time visitor see, and the fixes that bring in more enquiries.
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
                <button type="button" className={s.share} onClick={share}>
                  {copied ? "Link copied" : "Share this result"}
                </button>
              </div>
            </section>

            <section className={s.previews}>
              <div>
                <div className={s.pLabel}>On Google</div>
                <div className={s.google}>
                  <div className={s.gUrl}>{report.snippet.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</div>
                  <div className={s.gTitle}>{report.snippet.title}</div>
                  <div className={s.gDesc}>{report.snippet.description || <span className={s.gMissing}>No description. Google picks a random line from your page.</span>}</div>
                </div>
              </div>
              <div>
                <div className={s.pLabel}>Shared on WhatsApp</div>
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
              </div>
            </section>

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
                ["Google", "Your title and description on Google, structured data, sitemap and indexing."],
                ["Sharing", "The card people see when your link is sent on WhatsApp, LinkedIn or X."],
                ["Getting in touch", "Whether a customer can actually reach you, and whether you measure it."],
              ].map(([g, d]) => (
                <div key={g} className={s.group}>
                  <div className={s.groupName}>{g}</div>
                  <div className={s.lineDetail}>{d}</div>
                </div>
              ))}
            </div>
            <p className={s.note}>
              Built by Param Minhas. Nothing is stored unless you send a message. <Link href="/work">See my work</Link>
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
