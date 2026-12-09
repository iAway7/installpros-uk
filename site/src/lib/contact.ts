/**
 * The contact form's fields and rules, shared by the form (to show errors as
 * people type) and the API route (which must not trust the browser). Error
 * wording follows the GOV.UK Design System: say what to do, no full stop.
 */

/** WordPress offered Sales Inquiry, My Order, Work Application and Technical Support. */
export const CONTACT_TOPICS = ["Sales enquiry", "My order", "Technical support", "Working with us"] as const;

export const CONTACT_FIELDS = ["name", "email", "phone", "topic", "message"] as const;
export type ContactField = (typeof CONTACT_FIELDS)[number];
export type ContactValues = Record<ContactField, string>;
export type ContactErrors = Partial<Record<ContactField, string>>;

export const CONTACT_MAX: Record<ContactField, number> = { name: 100, email: 254, phone: 30, topic: 40, message: 5000 };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]+$/;

export function validateContact(raw: ContactValues): ContactErrors {
  const v = Object.fromEntries(CONTACT_FIELDS.map((f) => [f, (raw[f] ?? "").trim()])) as ContactValues;
  const e: ContactErrors = {};
  if (!v.name) e.name = "Enter your name";
  else if (v.name.length > CONTACT_MAX.name) e.name = "Your name must be 100 characters or less";
  if (!v.email) e.email = "Enter your email address";
  else if (v.email.length > CONTACT_MAX.email || !EMAIL.test(v.email))
    e.email = "Enter an email address in the correct format, like name@example.com";
  const digits = v.phone.replace(/\D/g, "").length;
  if (v.phone && (!PHONE.test(v.phone) || digits < 7 || digits > 15 || v.phone.length > CONTACT_MAX.phone))
    e.phone = "Enter a phone number in the correct format, like 07700 900982, or leave it blank";
  if (!(CONTACT_TOPICS as readonly string[]).includes(v.topic)) e.topic = "Select what your message is about";
  if (!v.message) e.message = "Enter your message";
  else if (v.message.length > CONTACT_MAX.message) e.message = "Your message must be 5,000 characters or less";
  return e;
}
