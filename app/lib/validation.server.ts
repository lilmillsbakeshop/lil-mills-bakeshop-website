import type { z } from "zod";

/**
 * Validate submitted form data against a zod schema.
 *
 * Never trust the browser: native `required` attributes are a convenience,
 * but every action must validate again here.
 */

/** Field name -> error message (first error only), for fields that failed. */
export type FormErrors = Partial<Record<string, string>>;

export type FormResult<S extends z.ZodType> =
  | { success: true; data: z.output<S> }
  | {
      success: false;
      errors: FormErrors;
      /** What was submitted, so the form can be redisplayed. */
      values: Record<string, string>;
    };

export function validateForm<S extends z.ZodType>(
  schema: S,
  formData: FormData,
): FormResult<S> {
  // Only text fields; ignore file uploads.
  const values: Record<string, string> = {};
  for (const [key, value] of formData) {
    if (typeof value === "string") values[key] = value;
  }

  const parsed = schema.safeParse(values);
  if (parsed.success) return { success: true, data: parsed.data };

  const errors: FormErrors = {};
  for (const issue of parsed.error.issues) {
    const field = String(issue.path[0] ?? "");
    if (field && !(field in errors)) errors[field] = issue.message;
  }
  return { success: false, errors, values };
}
