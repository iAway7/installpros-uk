"use client";

import { useEffect, useRef, useState } from "react";
import { AlertOctagon, CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { CONTACT_FIELDS, CONTACT_MAX, CONTACT_TOPICS, validateContact, type ContactErrors, type ContactField, type ContactValues } from "@/lib/contact";
import { previousPath } from "@/lib/previous-path";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

/* The design system's text field (see the funnel's system/input): 1.5px field
   border, neutral focus ring. A field with an error is red at rest and takes
   the normal focus style when focused, as in GOV.UK Frontend, so focus stays
   easy to see among several red fields; the message under it keeps the error. */
const FIELD =
  "w-full rounded-lg border-[length:var(--border-field)] bg-background px-4 text-entry text-foreground placeholder:text-muted-foreground transition-colors duration-quick focus-visible:outline-none";
const RESTING = "border-field hover:border-field-hover focus-visible:border-selection-border focus-ring";
const INVALID = "border-error focus-visible:border-selection-border focus-ring";

/* The design system's Note (system/note.tsx with status-tint.ts), copied: dark
   text on a light tint with a border, colour on the icon only. */
const NOTE = "items-start gap-3 rounded-lg border px-4 py-3.5 text-body text-foreground";
const NOTE_ERROR = "border-error/30 bg-error/[0.06]";
const NOTE_SUCCESS = "border-success/30 bg-success/[0.06]";
const LINK = "font-semibold underline underline-offset-4";

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="mt-2 flex items-start gap-2 text-body-sm text-error">
      <AlertOctagon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

function Label({ htmlFor, children, hint }: { htmlFor: string; children: React.ReactNode; hint?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 flex items-baseline gap-2 text-body font-semibold text-foreground">
      {children}
      {hint && <span className="text-caption font-normal text-muted-foreground">{hint}</span>}
    </label>
  );
}

const Email = () => (
  <a href={`mailto:${SITE.email}`} className={LINK}>
    {SITE.email}
  </a>
);
const Phone = () => (
  <a href={SITE.phoneHref} className={LINK}>
    {SITE.phone}
  </a>
);

/** The page someone was on before the contact page, for Will's team. */
function cameFrom() {
  const previous = previousPath();
  if (previous) return previous;
  try {
    const ref = new URL(document.referrer);
    return ref.origin === window.location.origin ? ref.pathname : "";
  } catch {
    return "";
  }
}

export function ContactForm() {
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [sent, setSent] = useState<{ name: string; email: string } | null>(null);
  // Until the script runs, the browser's own checks guard the plain form post
  // (required, email format, length). Once it runs, the GOV.UK-style
  // messages below take over.
  const [enhanced, setEnhanced] = useState(false);
  // A note from a plain form post stays up until the next scripted send.
  const [notesDone, setNotesDone] = useState(false);
  const doneRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => setEnhanced(true), []);
  useEffect(() => {
    if (sent) doneRef.current?.focus();
  }, [sent]);

  function onChange(e: React.FormEvent<HTMLFormElement>) {
    const name = (e.target as HTMLInputElement).name as ContactField;
    if (errors[name]) setErrors(({ [name]: _gone, ...rest }) => rest);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    if (!notesDone) {
      setNotesDone(true);
      if (window.location.hash.startsWith("#message-")) window.history.replaceState(null, "", window.location.pathname);
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    const values = Object.fromEntries(CONTACT_FIELDS.map((f) => [f, String(data.get(f) ?? "")])) as ContactValues;
    const found = validateContact(values);
    setErrors(found);
    const first = CONTACT_FIELDS.find((f) => found[f]);
    if (first) {
      setStatus("idle");
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact/", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, website: data.get("website") ?? "", from: cameFrom() }),
      });
      if (res.ok) {
        setSent({ name: values.name.trim().split(/\s+/)[0], email: values.email.trim() });
        return;
      }
      const json = res.status === 400 ? await res.json().catch(() => null) : null;
      if (json?.errors && Object.keys(json.errors).length) {
        setErrors(json.errors);
        setStatus("idle");
        const bad = CONTACT_FIELDS.find((f) => json.errors[f]);
        if (bad) (form.elements.namedItem(bad) as HTMLElement | null)?.focus();
        return;
      }
      setStatus("failed");
    } catch {
      setStatus("failed");
    }
  }

  if (sent)
    return (
      <div className="py-6">
        <CheckCircle2 className="h-9 w-9 text-success" aria-hidden />
        <h3 ref={doneRef} tabIndex={-1} className="mt-5 text-title text-foreground focus:outline-none">
          Thanks, {sent.name}. Your message is on its way.
        </h3>
        <p className="mt-2 text-body text-muted-foreground">
          We&apos;ll reply to {sent.email}. If it&apos;s urgent, call us on{" "}
          <a href={SITE.phoneHref} className="font-semibold text-foreground underline underline-offset-4">
            {SITE.phone}
          </a>
          .
        </p>
      </div>
    );

  const field = (f: ContactField) => ({
    id: `contact-${f}`,
    name: f,
    "aria-invalid": Boolean(errors[f]),
    "aria-describedby": errors[f] ? `contact-${f}-error` : undefined,
  });
  // The plain post's notes: hidden until the URL names one (CSS :target).
  const postNote = cn(NOTE, "hidden scroll-mt-28 target:flex", notesDone && "!hidden");

  return (
    <form method="post" action="/api/contact/" noValidate={enhanced} onSubmit={onSubmit} onChange={onChange} className="relative space-y-6">
      {/* Answers to a plain form post, sent before the page's script loaded
          or without it: the API redirects back here with one of these ids in
          the URL. */}
      <p id="message-sent" className={cn(postNote, NOTE_SUCCESS)}>
        <CheckCircle2 className="mt-0.5 h-[18px] w-[18px] shrink-0 text-success" aria-hidden />
        <span>
          Thanks. Your message is on its way. If it&apos;s urgent, call us on <Phone />.
        </span>
      </p>
      <p id="message-invalid" className={cn(postNote, NOTE_ERROR)}>
        <AlertOctagon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-error" aria-hidden />
        <span>
          Your message could not be sent. Check your details and send it again, or email us at <Email />.
        </span>
      </p>
      <p id="message-not-sent" className={cn(postNote, NOTE_ERROR)}>
        <AlertOctagon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-error" aria-hidden />
        <span>
          Your message could not be sent. Please try again later, or email us at <Email /> or call us on <Phone />.
        </span>
      </p>

      <div>
        <Label htmlFor="contact-name">Name</Label>
        <input {...field("name")} type="text" autoComplete="name" required
          className={cn(FIELD, "h-control", errors.name ? INVALID : RESTING)} />
        {errors.name && <FieldError id="contact-name-error">{errors.name}</FieldError>}
      </div>
      <div>
        <Label htmlFor="contact-email">Email</Label>
        <input {...field("email")} type="email" autoComplete="email" inputMode="email" spellCheck={false} required
          maxLength={CONTACT_MAX.email} pattern="[^\s@]+@[^\s@]+\.[^\s@]{2,}"
          className={cn(FIELD, "h-control", errors.email ? INVALID : RESTING)} />
        {errors.email && <FieldError id="contact-email-error">{errors.email}</FieldError>}
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <Label htmlFor="contact-phone" hint="Optional">Phone</Label>
          <input {...field("phone")} type="tel" autoComplete="tel" inputMode="tel" maxLength={CONTACT_MAX.phone}
            pattern="\+?[0-9\s\(\)\.\-]+"
            className={cn(FIELD, "h-control", errors.phone ? INVALID : RESTING)} />
          {errors.phone && <FieldError id="contact-phone-error">{errors.phone}</FieldError>}
        </div>
        <div>
          <Label htmlFor="contact-topic">What&apos;s it about?</Label>
          <div className="relative">
            <select {...field("topic")} required defaultValue="" className={cn(FIELD, "h-control cursor-pointer appearance-none pr-11", errors.topic ? INVALID : RESTING)}>
              <option value="" disabled>
                Choose one
              </option>
              {CONTACT_TOPICS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          </div>
          {errors.topic && <FieldError id="contact-topic-error">{errors.topic}</FieldError>}
        </div>
      </div>
      <div>
        <Label htmlFor="contact-message">Message</Label>
        <textarea {...field("message")} rows={6} required
          className={cn(FIELD, "resize-y py-3", errors.message ? INVALID : RESTING)} />
        {errors.message && <FieldError id="contact-message-error">{errors.message}</FieldError>}
      </div>

      {/* People never see this; form-filling bots do. */}
      <div aria-hidden="true" className="absolute -left-[10000px] top-0 h-px w-px overflow-hidden">
        <label htmlFor="contact-website">Leave this empty</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {status === "failed" && (
        <p role="alert" className={cn(NOTE, NOTE_ERROR, "flex")}>
          <AlertOctagon className="mt-0.5 h-[18px] w-[18px] shrink-0 text-error" aria-hidden />
          <span>
            Your message could not be sent. Please try again, or email us at <Email /> or call us on <Phone />.
          </span>
        </p>
      )}
      <p role="status" className="sr-only">
        {status === "sending" ? "Sending your message" : ""}
      </p>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <button
          type="submit"
          aria-disabled={status === "sending" || undefined}
          className="inline-flex h-control shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-[18px] text-button font-bold uppercase tracking-[-0.2px] text-primary-foreground transition-colors duration-quick hover:bg-brand-hover focus-ring-solid aria-disabled:cursor-wait aria-disabled:opacity-70"
        >
          {status === "sending" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Sending
            </>
          ) : (
            "Send message"
          )}
        </button>
        <p className="text-body-sm text-muted-foreground">
          We&apos;ll use your details to reply to you. Read our{" "}
          {/* A new tab, so reading it never loses what was typed (GOV.UK's rule
              for links inside a form). */}
          <a href="/privacy-policy/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
            privacy policy (opens in a new tab)
          </a>
          .
        </p>
      </div>
    </form>
  );
}
