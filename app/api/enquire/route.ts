import { NextResponse } from "next/server";

// Work enquiries from /work and the home contact form.
// Sends to Param's inbox through FormSubmit (free, no key). The first send makes FormSubmit
// email Param a one-time "activate this form" link; after he clicks it, every enquiry lands in his inbox.
// Honeypot field `website_url` and a simple per-IP throttle keep bots out.

// FormSubmit alias for minhas.param@gmail.com, so the address is not in the request.
const TO = process.env.ENQUIRY_TO || "5d318613a22d26d08692383a7b02178f";
// Every enquiry is also saved (public.param_enquiries via anon RPC submit_param_enquiry), so none is lost
// if the email step fails. Publishable key only; the table has no anon access.
const DB_URL = "https://jybloszaucgqlbkzquqw.supabase.co/rest/v1/rpc/submit_param_enquiry";
const DB_KEY = process.env.ENQUIRY_DB_KEY || "sb_publishable_LklrPFlR8TjDoT9ZV8PizA_wkIL9uNR";

async function hashIp(ip: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pm-enq:" + ip));
  return Array.from(new Uint8Array(d)).slice(0, 16).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function save(row: Record<string, unknown>) {
  try {
    const r = await fetch(DB_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: DB_KEY, Authorization: `Bearer ${DB_KEY}` },
      body: JSON.stringify(row),
    });
    return r.ok;
  } catch (e) {
    console.error("enquire: save error", e);
    return false;
  }
}
const SERVICES = ["Brand building", "Marketing and growth", "Websites", "Fractional CMO", "Something else"];
const hits = new Map<string, number[]>();

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "bad_request" }, { status: 400 });
  }

  // Bots fill the hidden field. Pretend it worked.
  if (clean(body.website_url, 200)) return NextResponse.json({ ok: true });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "anon";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  if (recent.length >= 5) return NextResponse.json({ ok: false, error: "slow_down" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const name = clean(body.name, 120);
  const email = clean(body.email, 200);
  const company = clean(body.company, 200);
  const message = clean(body.message, 4000);
  const budget = clean(body.budget, 60);
  const source = clean(body.source, 120);
  const services = Array.isArray(body.services)
    ? body.services.filter((s): s is string => typeof s === "string" && SERVICES.includes(s))
    : [];

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ ok: false, error: "name_and_email" }, { status: 400 });
  }

  const subject = `Enquiry: ${services.join(", ") || "General"} from ${name}${company ? ` (${company})` : ""}`;

  let emailed = false;
  try {
    const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(TO)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: "https://paramminhas.com",
        Referer: "https://paramminhas.com/work",
      },
      body: JSON.stringify({
        _subject: subject,
        _replyto: email,
        _template: "box",
        _captcha: "false",
        Name: name,
        Email: email,
        "Company or website": company || "-",
        "Looking for": services.join(", ") || "-",
        Budget: budget || "-",
        Message: message || "-",
        "Came from": source || "-",
      }),
    });
    const data = await res.json().catch(() => ({}));
    emailed = res.ok && data?.success !== "false" && data?.success !== false;
    if (!emailed) console.error("enquire: formsubmit refused", res.status, data);
  } catch (e) {
    console.error("enquire: send error", e);
  }

  const saved = await save({
    p_name: name, p_email: email, p_company: company, p_services: services, p_budget: budget,
    p_message: message, p_source: source, p_ip_hash: await hashIp(ip), p_emailed: emailed,
  });

  if (!emailed && !saved) return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
