import type { FormField, FormSchema } from './types';

/** The field that shows the captcha. The backend adds it to the schema. */
export const CAPTCHA_FIELD = 'captchaWidget';
/** The fields that the captcha adds to a form. They are not the editor's. */
export const CAPTCHA_FIELDS = [CAPTCHA_FIELD, 'captchaToken'];

/** The schema of a form without fields. */
export const emptySchema = (): FormSchema => ({
  fieldsets: [{ id: 'default', title: 'Default', fields: [] }],
  properties: {},
  required: [],
});

/** The type of a field, whichever way the form stores it. */
export const getFactory = (field?: FormField): string | undefined =>
  typeof field?.factory === 'object' ? field.factory?.value : field?.factory;

/**
 * The schema of a form, ready to use: every part is there, and no field has
 * the `required` key that some forms store in the field itself, which JSON
 * schema does not allow. The schema passed in does not change.
 */
export const normalizeSchema = (schema?: Partial<FormSchema>): FormSchema => {
  const empty = emptySchema();
  const properties = Object.fromEntries(
    Object.entries(schema?.properties ?? {}).map(([id, field]) => {
      const { required, ...rest } = (field ?? {}) as FormField;
      return [id, rest];
    }),
  );
  return {
    ...schema,
    fieldsets: schema?.fieldsets?.length
      ? schema.fieldsets.map((fieldset) => ({
          ...fieldset,
          fields: fieldset.fields ?? [],
        }))
      : empty.fieldsets,
    properties,
    required: schema?.required ?? [],
  };
};

/** The schema with the captcha as the last field of its fieldset. */
export const moveCaptchaLast = (schema: FormSchema): FormSchema => ({
  ...schema,
  fieldsets: schema.fieldsets.map((fieldset) =>
    fieldset.fields.includes(CAPTCHA_FIELD)
      ? {
          ...fieldset,
          fields: [
            ...fieldset.fields.filter((id) => id !== CAPTCHA_FIELD),
            CAPTCHA_FIELD,
          ],
        }
      : fieldset,
  ),
});

/** The schema without the fields of the captcha, for the form builder. */
export const withoutCaptcha = (schema: FormSchema): FormSchema => ({
  ...schema,
  fieldsets: schema.fieldsets.map((fieldset) => ({
    ...fieldset,
    fields: fieldset.fields.filter((id) => !CAPTCHA_FIELDS.includes(id)),
  })),
  properties: Object.fromEntries(
    Object.entries(schema.properties).filter(
      ([id]) => !CAPTCHA_FIELDS.includes(id),
    ),
  ),
});

/** The ids and titles of the fields that hold an email address. */
export const getEmailFields = (
  schema?: Partial<FormSchema>,
): Array<[string, string]> =>
  Object.entries(schema?.properties ?? {})
    .filter(([, field]) =>
      ['label_email', 'Email'].includes(getFactory(field) ?? ''),
    )
    .map(([id, field]) => [id, field.title ?? id]);
