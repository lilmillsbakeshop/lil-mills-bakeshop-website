import { Resend } from "resend";

import { site } from "~/config/site";

/**
 * Sending email (server only: the `.server.ts` suffix keeps this, and the
 * API key it reads, out of the browser bundle).
 *
 * Environment variables (set in Vercel, and in a local `.env` for dev):
 *   RESEND_API_KEY       Resend API key (sending access only)
 *   CONTACT_FROM_EMAIL   Address on our verified sending domain, e.g.
 *                        contact@send.lilmillsbakeshop.com
 *   CONTACT_TO_EMAIL     Where contact messages go, e.g. the bakery's inbox.
 *                        Point this at your own address on preview deployments
 *                        so test messages do not reach the owner.
 *
 * The visitor is never the sender (that would fail SPF/DMARC); their address
 * goes in Reply-To instead, so "Reply" in the inbox answers the visitor.
 */

export type ContactMessage = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
};

export type SendResult = { ok: true } | { ok: false };

/** Collapse line breaks so visitor text can never add extra email headers. */
function oneLine(text: string) {
  return text.replace(/[\r\n]+/g, " ").trim();
}

export async function sendContactEmail(
  contact: ContactMessage,
): Promise<SendResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;

  if (!apiKey || !from || !to) {
    // Log which setting is missing, never any submitted values.
    console.error("[email] missing RESEND_API_KEY, CONTACT_FROM_EMAIL or CONTACT_TO_EMAIL");
    return { ok: false };
  }

  const name = oneLine(`${contact.firstName} ${contact.lastName}`);

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: `"${site.name} website" <${from}>`,
      to,
      replyTo: contact.email,
      subject: `[Website contact] Message from ${name}`,
      // Plain text only, so nothing the visitor typed is ever treated as HTML.
      text: `From: ${name} <${contact.email}>\n\n${contact.message}\n`,
    });

    if (error) {
      // Resend's error name is safe to log (no personal information).
      console.error(`[email] Resend rejected the message: ${error.name}`);
      return { ok: false };
    }
    return { ok: true };
  } catch {
    console.error("[email] could not reach Resend");
    return { ok: false };
  }
}
