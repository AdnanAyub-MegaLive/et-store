import "server-only";
import { SITE } from "@/lib/site";

/**
 * Email via Resend's HTTP API (no extra package). Needs RESEND_API_KEY.
 * MAIL_FROM must be an address on a domain verified in Resend, e.g. "ET-Store <noreply@et-store.shop>".
 * Store notifications go to MAIL_TO (default: the support email).
 */
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export const mailConfigured = () => !!process.env.RESEND_API_KEY;
export const adminInbox = () => process.env.MAIL_TO || SITE.supportEmail;

export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string }): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV !== "production") console.info("[mail not configured]", opts.subject, "→", opts.to);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.MAIL_FROM || "ET-Store <onboarding@resend.dev>",
        to: [opts.to],
        subject: opts.subject,
        text: opts.text,
        html: `<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;white-space:pre-wrap">${esc(opts.text)}</div>`,
        ...(opts.replyTo && { reply_to: opts.replyTo }),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) console.error("Email failed:", res.status, (await res.text()).slice(0, 300));
    return res.ok;
  } catch (e) {
    console.error("Email failed:", e);
    return false;
  }
}

/** Notify the store owner (never throws, never blocks the visitor on failure). */
export function notifyAdmin(subject: string, text: string, replyTo?: string) {
  return sendMail({ to: adminInbox(), subject: `[ET-Store] ${subject}`, text, replyTo });
}
