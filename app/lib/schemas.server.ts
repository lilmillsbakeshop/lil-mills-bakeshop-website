import { z } from "zod";

/**
 * Validation schemas for the site's forms. The messages are shown to visitors,
 * so keep them short and friendly. Only the first error per field is shown.
 *
 * Server-only (note the .server.ts suffix), so zod is not shipped to the browser.
 */

/** A required text field: trimmed, not empty, not too long. */
const requiredText = (label: string, maxLength: number) =>
  z
    .string({ error: `${label} is required.` })
    .trim()
    .min(1, `${label} is required.`)
    .max(maxLength, `${label} must be ${maxLength} characters or fewer.`);

/** A required, well-formed email address. */
export const emailSchema = z
  .string({ error: "Email is required." })
  .trim()
  .min(1, "Email is required.")
  .max(254, "Email must be 254 characters or fewer.")
  .pipe(z.email("Enter a valid email address."));

export const contactSchema = z.object({
  firstName: requiredText("First name", 100),
  lastName: requiredText("Last name", 100),
  email: emailSchema,
  message: requiredText("Message", 5000),
});

export const subscribeSchema = z.object({
  email: emailSchema,
});
