/**
 * Honeypot spam trap, shared by the form (browser) and the actions (server).
 *
 * Forms include an extra field that real visitors never see or fill in (see
 * `components/Honeypot.tsx`). Simple bots fill in every field they find, so a
 * submission with a value in it is treated as spam and silently ignored.
 *
 * The name is deliberately not something browsers autofill (like "website" or
 * "url"), so a real visitor's autofill can't trip it by accident.
 *
 * This only stops simple bots. It is one layer, not a complete defense.
 */
export const HONEYPOT_FIELD = "extraInfo";

/** True if the hidden field was filled in, which real visitors never do. */
export function isHoneypotTripped(formData: FormData): boolean {
  const value = formData.get(HONEYPOT_FIELD);
  if (value === null) return false;
  return !(typeof value === "string" && value.trim() === "");
}
