/**
 * Server-side form validation helpers.
 *
 * Never trust the browser: native `required` attributes are a convenience,
 * but every action must validate again here.
 */

export type FieldErrors<K extends string> = Partial<Record<K, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Read a text field from form data as a trimmed string ("" if missing). */
export function getText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

/** Returns an error message for a required text field, or undefined if valid. */
export function checkRequired(
  value: string,
  label: string,
  maxLength: number,
): string | undefined {
  if (!value) return `${label} is required.`;
  if (value.length > maxLength) {
    return `${label} must be ${maxLength} characters or fewer.`;
  }
  return undefined;
}

/** Returns an error message for a required email field, or undefined if valid. */
export function checkEmail(value: string): string | undefined {
  if (!value) return "Email is required.";
  if (value.length > 254 || !EMAIL_PATTERN.test(value)) {
    return "Enter a valid email address.";
  }
  return undefined;
}

/** Drop undefined entries so `Object.keys(errors).length` means "has errors". */
export function compactErrors<K extends string>(
  errors: Record<K, string | undefined>,
): FieldErrors<K> {
  const result: FieldErrors<K> = {};
  for (const key of Object.keys(errors) as K[]) {
    const message = errors[key];
    if (message) result[key] = message;
  }
  return result;
}
