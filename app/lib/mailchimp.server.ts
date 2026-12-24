import { createHash } from "node:crypto";

/**
 * Mailing list signups (server only: the `.server.ts` suffix keeps this, and
 * the API key it reads, out of the browser bundle).
 *
 * Environment variables (set in Vercel, and in a local `.env` for dev):
 *   MAILCHIMP_API_KEY      Mailchimp API key. Ends in the server prefix, e.g.
 *                          "...-us6", which decides which host we call.
 *   MAILCHIMP_AUDIENCE_ID  The audience (list) that signups are added to.
 *
 * How a signup is stored:
 * - We "add or update" the member with `status_if_new: "pending"`. For a NEW
 *   address, Mailchimp emails a confirmation link (double opt-in) and only
 *   subscribes them after they click it. This stops bots from signing up
 *   other people's addresses.
 * - For an address that is ALREADY on the audience we change nothing (we send
 *   no `status`). So someone who unsubscribed is never silently resubscribed,
 *   and we never reveal to a visitor whether an address was already on the list.
 */

export type SubscribeResult = { ok: true } | { ok: false };

export async function addSubscriber(email: string): Promise<SubscribeResult> {
  const apiKey = process.env.MAILCHIMP_API_KEY;
  const audienceId = process.env.MAILCHIMP_AUDIENCE_ID;
  const server = apiKey?.split("-")[1];

  if (!apiKey || !audienceId || !server) {
    // Log which setting is missing, never any submitted values.
    console.error(
      "[mailchimp] missing or malformed MAILCHIMP_API_KEY or MAILCHIMP_AUDIENCE_ID",
    );
    return { ok: false };
  }

  // Mailchimp identifies a member by the MD5 hash of their lowercase email.
  const normalized = email.trim().toLowerCase();
  const memberId = createHash("md5").update(normalized).digest("hex");
  const url = `https://${server}.api.mailchimp.com/3.0/lists/${encodeURIComponent(audienceId)}/members/${memberId}`;

  try {
    const response = await fetch(url, {
      method: "PUT",
      headers: {
        // Basic auth: any username, the API key as the password.
        Authorization: `Basic ${Buffer.from(`site:${apiKey}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email_address: normalized,
        status_if_new: "pending",
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      // Log the status and Mailchimp's short error title only. The longer
      // "detail" text can contain the visitor's email address.
      const body = (await response.json().catch(() => ({}))) as {
        title?: string;
      };
      console.error(
        `[mailchimp] signup rejected: ${response.status} ${body.title ?? ""}`,
      );
      return { ok: false };
    }
    return { ok: true };
  } catch {
    console.error("[mailchimp] could not reach Mailchimp");
    return { ok: false };
  }
}
