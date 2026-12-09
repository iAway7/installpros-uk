import { NextResponse } from "next/server";
import { CONTACT_FIELDS, validateContact, type ContactValues } from "@/lib/contact";

/**
 * The contact form. WordPress emailed each message to sales@ and also kept a
 * copy in its database (Elementor's Submissions); this only emails, through
 * Brevo's transactional API, from the team. subdomain Brevo already sends the
 * lead emails from, with Reply-To set to the visitor so a reply goes straight
 * back to them. Brevo's own log of sent email is the only other copy.
 *
 * Vercel environment variables:
 *   BREVO_API_KEY  required. Without it the route answers 503 and the form
 *                  asks people to email or call instead.
 *   CONTACT_TO     default sales@installpros.co.uk
 *   CONTACT_FROM   default sales@team.installpros.co.uk
 *
 * Spam: only the site's own pages may post (browsers send Origin on every
 * POST), and a hidden field people never see gets a fake success, so a bot
 * learns nothing. Plus a small per-instance rate limit, which slows a flood
 * from one address without needing a store. There is no minimum time on the
 * page: it can't tell a fast bot from a person whose browser restored the
 * text, and the cost of getting that wrong is a lost message.
 *
 * A plain form post (not JSON) comes from a browser that had not run the
 * page's script yet, or never will. It gets the same checks and a redirect
 * back to the form with #message-sent, #message-invalid or #message-not-sent,
 * which the page shows with CSS :target, so it works without the script too.
 */

const TO = process.env.CONTACT_TO || "sales@installpros.co.uk";
const FROM = process.env.CONTACT_FROM || "sales@team.installpros.co.uk";
const WINDOW_MS = 10 * 60 * 1000;
const PER_WINDOW = 5;
const hits = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > PER_WINDOW;
}

function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  let host = "";
  try {
    host = new URL(origin).host;
  } catch {
    return false;
  }
  return [req.headers.get("x-forwarded-host"), req.headers.get("host")].some((h) => h?.split(",")[0].trim() === host);
}

function esc(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

const oneLine = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

type Outcome = "sent" | "invalid" | "not-sent";

export async function POST(req: Request) {
  const plain = !(req.headers.get("content-type") ?? "").includes("application/json");
  const reply = (outcome: Outcome, json: Record<string, unknown> = {}, status = 200) =>
    plain
      ? new Response(null, { status: 303, headers: { location: `/contact-us/#message-${outcome}` } })
      : NextResponse.json({ ok: outcome === "sent", ...json }, { status });

  if (!sameOrigin(req)) return reply("not-sent", { error: "forbidden" }, 403);

  let body: Record<string, unknown>;
  try {
    body = plain ? Object.fromEntries(await req.formData()) : await req.json();
  } catch {
    return reply("invalid", {}, 400);
  }
  if (!body || typeof body !== "object") return reply("invalid", {}, 400);

  const str = (k: string) => (typeof body[k] === "string" ? (body[k] as string) : "");
  const values = Object.fromEntries(CONTACT_FIELDS.map((f) => [f, str(f).trim()])) as ContactValues;

  // Bots: pretend it worked.
  if (str("website")) return reply("sent");

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (limited(ip)) return reply("not-sent", { error: "rate_limited" }, 429);

  const errors = validateContact(values);
  if (Object.keys(errors).length) return reply("invalid", { errors }, 400);

  const key = process.env.BREVO_API_KEY;
  if (!key) {
    console.error("contact form: BREVO_API_KEY is not set, message not sent");
    return reply("not-sent", { error: "not_configured" }, 503);
  }

  const from = str("from");
  const page = /^\/[\w\-/.]{0,200}$/.test(from) ? from : "";
  const { name, email, phone, topic, message } = values;
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ["Phone", phone || "Not given"],
    ["About", topic],
    ["Came from", page ? `installpros.co.uk${page}` : "Not known"],
  ];
  const html =
    `<p>A message from the contact form on installpros.co.uk.</p><table cellpadding="0" cellspacing="0">` +
    rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#6b6b6b">${k}</td><td style="padding:4px 0">${esc(v)}</td></tr>`).join("") +
    `</table><p style="margin-top:20px;white-space:pre-wrap">${esc(message)}</p>`;
  const text = rows.map(([k, v]) => `${k}: ${v}`).join("\n") + `\n\n${message}`;

  try {
    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": key, "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "Install Pros website", email: FROM },
        to: [{ email: TO }],
        // No display name: Brevo caps it at 70 characters and mangles some
        // accented names with punctuation. The name is in the subject anyway.
        replyTo: { email },
        subject: `Website message: ${topic} from ${oneLine(name)}`,
        htmlContent: html,
        textContent: text,
        tags: ["website-contact"],
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      console.error("contact form: Brevo answered", res.status);
      return reply("not-sent", { error: "send_failed" }, 502);
    }
  } catch (err) {
    console.error("contact form: Brevo unreachable", err instanceof Error ? err.name : "unknown");
    return reply("not-sent", { error: "send_failed" }, 502);
  }
  return reply("sent");
}
