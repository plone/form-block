import { CAPTCHA_FIELD, getFactory } from '../schema/schema';
import type {
  FormBlockData,
  FormField,
  FormSchema,
  FormValues,
} from '../schema/types';

/** The field types that show something and take no answer. */
export const DISPLAY_ONLY_FACTORIES = ['static_text'];

const isYesNo = (field?: FormField) =>
  ['label_boolean_field', 'Yes/No'].includes(getFactory(field) ?? '') ||
  field?.type === 'boolean';

const pad = (value: number) => String(value).padStart(2, '0');

const convertValue = (field: FormField | undefined, value: unknown) => {
  const factory = getFactory(field);
  if (isYesNo(field)) {
    return value === true;
  }
  if (factory === 'number' && value !== undefined && value !== null) {
    return value === '' ? undefined : Number(value);
  }
  if (factory === 'time' && value && typeof value === 'object') {
    const { hour, minute } = value as { hour: number; minute: number };
    return `${pad(hour)}:${pad(minute)}`;
  }
  return value;
};

/**
 * The answers of a form, as the backend takes them.
 *
 * They are in the order of the form. Empty answers, and the fields that take
 * none, are left out. A field that is not in the form is left out too, except
 * the honeypot: the backend refuses the submission when a bot filled it.
 *
 * @param schema The schema of the form.
 * @param values The values of the form, by field.
 * @param options.excludedFactories The field types to leave out.
 * @param options.honeypot The name of the honeypot field, if there is one.
 */
export const prepareSubmission = (
  schema: FormSchema,
  values: FormValues,
  {
    excludedFactories = DISPLAY_ONLY_FACTORIES,
    honeypot,
  }: { excludedFactories?: string[]; honeypot?: string } = {},
): FormValues => {
  const entries = schema.fieldsets
    .flatMap((fieldset) => fieldset.fields)
    .filter(
      (id) =>
        id in values &&
        !excludedFactories.includes(getFactory(schema.properties[id]) ?? ''),
    )
    .map((id) => [id, convertValue(schema.properties[id], values[id])] as const)
    .filter(([, value]) => value !== null && value !== undefined);

  const submission: FormValues = Object.fromEntries(entries);
  if (honeypot && values[honeypot]) {
    submission[honeypot] = values[honeypot];
  }
  return submission;
};

/** The name of the honeypot field of a form, if the form has one. */
export const getHoneypot = (data: FormBlockData): string | undefined =>
  data.captcha === 'honeypot' ? data.captcha_props?.provider : undefined;

/** The titles of the required checkboxes that are not checked. */
export const getUncheckedRequired = (
  schema: FormSchema,
  values: FormValues,
): string[] =>
  schema.fieldsets
    .flatMap((fieldset) => fieldset.fields)
    .filter(
      (id) =>
        schema.required?.includes(id) &&
        isYesNo(schema.properties[id]) &&
        values[id] !== true,
    )
    .map((id) => schema.properties[id]?.title ?? id);

const splitLines = (value: string): string[] =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * The defaults of the fields, by field. A checkbox group stores its default as
 * a text, with a choice in each line. The text to show has no value.
 */
export const getDefaultValues = (schema: FormSchema): FormValues =>
  Object.fromEntries(
    Object.entries(schema.properties)
      .filter(
        ([, field]) =>
          field.default !== undefined &&
          field.default !== null &&
          field.default !== '' &&
          !DISPLAY_ONLY_FACTORIES.includes(getFactory(field) ?? ''),
      )
      .map(([id, field]) => [
        id,
        getFactory(field) === 'checkbox_group' &&
        typeof field.default === 'string'
          ? splitLines(field.default)
          : field.default,
      ]),
  );

/**
 * The values that differ from the defaults of the fields when a form opens:
 * the draft, then the query string on top of it.
 *
 * A field takes its value from the parameter with its id, or with its
 * `queryParameterName`, which wins.
 */
export const getInitialValues = (
  schema: FormSchema,
  {
    draft = {},
    query = {},
  }: { draft?: FormValues; query?: Record<string, unknown> } = {},
): FormValues => {
  const values: FormValues = { ...draft };
  Object.entries(schema.properties).forEach(([id, field]) => {
    if (
      getFactory(field) === 'checkbox_group' &&
      typeof field.default === 'string' &&
      values[id] === undefined
    ) {
      values[id] = splitLines(field.default);
    }
    const parameter = field.queryParameterName;
    const value =
      (parameter ? query[parameter] : undefined) ?? query[id] ?? undefined;
    if (value !== undefined) {
      values[id] = value;
    }
  });
  return values;
};

/** One answer in the summary of the thank you message. */
export interface SummaryItem {
  id: string;
  title: string;
  field: FormField;
  value: unknown;
}

/**
 * The answers to list in the thank you message. Files, hidden fields and the
 * captcha are left out.
 */
export const getSummary = (
  schema: FormSchema,
  submission: FormValues,
): SummaryItem[] =>
  Object.keys(submission)
    .filter((id) => {
      const field = schema.properties[id];
      return (
        field &&
        field.type !== 'object' &&
        id !== CAPTCHA_FIELD &&
        getFactory(field) !== 'hidden'
      );
    })
    .map((id) => ({
      id,
      title: schema.properties[id].title ?? id,
      field: schema.properties[id],
      value: submission[id],
    }));
