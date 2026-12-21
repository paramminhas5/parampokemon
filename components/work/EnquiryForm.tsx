"use client";
import { useState } from "react";
import s from "./work.module.css";

const NEEDS = ["Brand building", "Marketing and growth", "Websites", "Fractional CMO", "Something else"];
const BUDGETS = ["Under $2K", "$2K to $5K", "$5K to $15K", "$15K+", "Not sure yet"];

export function EnquiryForm({
  source = "work",
  compact = false,
  company = "",
  message = "",
  needs: startNeeds = [],
}: { source?: string; compact?: boolean; company?: string; message?: string; needs?: string[] }) {
  const [needs, setNeeds] = useState<string[]>(startNeeds);
  const [budget, setBudget] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  function toggle(n: string) {
    setNeeds((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setErr("");
    try {
      const res = await fetch("/api/enquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          email: f.get("email"),
          company: f.get("company"),
          message: f.get("message"),
          website_url: f.get("website_url"),
          services: needs,
          budget,
          source,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "send_failed");
      setState("sent");
    } catch (e2) {
      setState("error");
      setErr(
        (e2 as Error).message === "name_and_email"
          ? "Add your name and a working email."
          : "That didn't go through. Email me at minhas.param@gmail.com and I'll reply today.",
      );
    }
  }

  if (state === "sent") {
    return (
      <div className={s.sent} role="status">
        <div className={s.sentTitle}>Got it. I reply to every enquiry myself, usually within a day.</div>
        <div className={s.sentNote}>If it's urgent, write to minhas.param@gmail.com.</div>
      </div>
    );
  }

  return (
    <form className={`${s.form} ${compact ? s.formCompact : ""}`} onSubmit={submit}>
      <fieldset className={s.fieldset}>
        <legend className={s.label}>What do you need?</legend>
        <div className={s.chips}>
          {NEEDS.map((n) => (
            <button
              type="button"
              key={n}
              className={`${s.chip} ${needs.includes(n) ? s.chipOn : ""}`}
              aria-pressed={needs.includes(n)}
              onClick={() => toggle(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <div className={s.row}>
        <label className={s.field}>
          <span className={s.label}>Name</span>
          <input name="name" required autoComplete="name" className={s.input} />
        </label>
        <label className={s.field}>
          <span className={s.label}>Email</span>
          <input name="email" type="email" required autoComplete="email" className={s.input} />
        </label>
      </div>
      <label className={s.field}>
        <span className={s.label}>Company or website</span>
        <input name="company" autoComplete="organization" className={s.input} defaultValue={company} />
      </label>
      {!compact && (
        <fieldset className={s.fieldset}>
          <legend className={s.label}>Budget (optional)</legend>
          <div className={s.chips}>
            {BUDGETS.map((b) => (
              <button
                type="button"
                key={b}
                className={`${s.chip} ${budget === b ? s.chipOn : ""}`}
                aria-pressed={budget === b}
                onClick={() => setBudget(budget === b ? "" : b)}
              >
                {b}
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <label className={s.field}>
        <span className={s.label}>What are you working on?</span>
        <textarea name="message" rows={compact ? 3 : 4} className={s.input} defaultValue={message} />
      </label>
      <input name="website_url" tabIndex={-1} autoComplete="off" className={s.hp} aria-hidden="true" />
      <button type="submit" className={s.submit} disabled={state === "sending"}>
        {state === "sending" ? "Sending..." : "Send to Param"}
      </button>
      {state === "error" && <div className={s.error}>{err}</div>}
    </form>
  );
}
