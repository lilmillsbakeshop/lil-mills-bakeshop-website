import { data } from "react-router";

import { isHoneypotTripped } from "~/lib/honeypot";
import { addSubscriber } from "~/lib/mailchimp.server";
import { subscribeSchema } from "~/lib/schemas.server";
import { validateForm, type FormErrors } from "~/lib/validation.server";
import type { Route } from "./+types/subscribe";

/**
 * Resource route (no page, no component): the footer's mailing list form
 * posts here from any page via a fetcher.
 */
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();

  // Spam trap: a bot filled in the hidden field. Pretend it worked, do nothing.
  if (isHoneypotTripped(formData)) {
    console.log("[subscribe] honeypot tripped, signup ignored");
    return { ok: true as const };
  }

  const result = validateForm(subscribeSchema, formData);

  if (!result.success) {
    const { errors, values } = result;
    return data(
      { ok: false as const, failed: false, errors, values },
      { status: 400 },
    );
  }

  // Never log the submitted email address (personal information).
  const added = await addSubscriber(result.data.email);
  if (!added.ok) {
    // Don't claim success when the address was not stored.
    return data(
      {
        ok: false as const,
        failed: true,
        errors: {} as FormErrors,
        values: result.data as Record<string, string>,
      },
      { status: 500 },
    );
  }

  return { ok: true as const };
}
