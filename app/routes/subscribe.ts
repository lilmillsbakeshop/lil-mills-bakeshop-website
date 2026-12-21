import { data } from "react-router";

import { subscribeSchema } from "~/lib/schemas.server";
import { validateForm } from "~/lib/validation.server";
import type { Route } from "./+types/subscribe";

/**
 * Resource route (no page, no component): the footer's mailing list form
 * posts here from any page via a fetcher.
 */
export async function action({ request }: Route.ActionArgs) {
  const result = validateForm(subscribeSchema, await request.formData());

  if (!result.success) {
    const { errors, values } = result;
    return data({ ok: false as const, errors, values }, { status: 400 });
  }

  // TODO: add the address to the mailing list once a provider is chosen.
  // Until then submissions are validated and discarded. Do not log the
  // submitted email address (personal information).
  console.log("[subscribe] signup received (storage not implemented yet)");

  return { ok: true as const };
}
