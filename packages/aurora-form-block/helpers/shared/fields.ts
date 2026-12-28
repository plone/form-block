import type { FormField } from '@plone/form-block';

export const asText = (value: unknown): string =>
  value === undefined || value === null ? '' : String(value);

export const emptyToUndefined = (value: string): string | undefined =>
  value === '' ? undefined : value;

/** A list of choices, whichever way the form holds it: one text, or a list. */
export const asList = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(String);
  return asText(value)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
};

/** The choices of a field, for a list of options. */
export const getOptions = (
  field: FormField,
): Array<{ value: string; label: string }> =>
  (field.choices ?? field.values?.map((value) => [value, value]) ?? []).map(
    ([value, label]) => ({ value, label }),
  );

/** The result of a function, or `null` when it fails: a date that is not one. */
export const attempt = <T>(read: () => T): T | null => {
  try {
    return read();
  } catch {
    return null;
  }
};

/** The HTML of a rich text, as the editor stores it. */
export const staticHTML = (value: unknown): string => {
  if (typeof value === 'string') return value;
  const data = (value as { data?: unknown } | null | undefined)?.data;
  return typeof data === 'string' ? data : '';
};
