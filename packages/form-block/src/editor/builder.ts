import type { FieldFactoryName } from '../schema/factories';
import { emptySchema, getFactory } from '../schema/schema';
import type { FormField, FormFieldset, FormSchema } from '../schema/types';

/** The data a new field starts with, the same as in Volto's schema editor. */
const INITIAL_DATA: Record<FieldFactoryName, Partial<FormField>> = {
  label_text_field: { type: 'string' },
  textarea: { type: 'string', widget: 'textarea' },
  label_email: { type: 'string', widget: 'email' },
  number: { type: 'number' },
  label_choice_field: { type: 'string', choices: [] },
  radio_group: { type: 'string', widget: 'radio_group', choices: [] },
  checkbox_group: { type: 'array', widget: 'checkbox_group' },
  label_boolean_field: { type: 'boolean' },
  label_date_field: { type: 'string', widget: 'date' },
  label_datetime_field: { type: 'string', widget: 'datetime' },
  time: { type: 'string', widget: 'time' },
  'File Upload': { type: 'object' },
  static_text: { type: 'object', widget: 'static_text' },
  hidden: { type: 'string', widget: 'hidden' },
};

/** The settings that a field type has, on top of the ones every field has. */
const FACTORY_SETTINGS: Record<FieldFactoryName, string[]> = {
  label_text_field: ['minLength', 'maxLength', 'default', 'placeholder'],
  textarea: ['minLength', 'maxLength', 'default', 'placeholder'],
  label_email: ['minLength', 'maxLength', 'default'],
  number: ['default'],
  label_choice_field: ['values', 'default'],
  radio_group: ['values', 'default'],
  checkbox_group: ['values', 'default'],
  label_boolean_field: ['default'],
  label_date_field: ['default'],
  label_datetime_field: ['default'],
  time: ['default'],
  'File Upload': ['size', 'accept'],
  static_text: ['default'],
  hidden: ['default'],
};

/** The settings of a field type. An unknown type has those of a text field. */
export const getFactorySettings = (factory?: string): string[] =>
  FACTORY_SETTINGS[factory as FieldFactoryName] ??
  FACTORY_SETTINGS.label_text_field;

/** The settings of a field, as its form in the builder holds them. */
export interface FieldSettings {
  factory?: string;
  id?: string;
  title?: string;
  description?: string;
  /** The fieldset the field is in. */
  fieldset?: string;
  queryParameterName?: string;
  required?: boolean;
  /** The choices, one in each line. */
  values?: string;
  [key: string]: unknown;
}

const NUMERIC_SETTINGS = [
  'minLength',
  'maxLength',
  'minimum',
  'maximum',
  'size',
];

const splitLines = (text: unknown): string[] =>
  String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/** An id from a text: `Your name?` gives `your_name`. */
export const slugifyId = (text: string, taken: string[] = []): string => {
  const base =
    text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '') || 'field';
  let id = base;
  for (let count = 1; taken.includes(id); count += 1) {
    id = `${base}_${count}`;
  }
  return id;
};

/** The settings of a field turned into the data that the form stores. */
const toFieldData = (settings: FieldSettings): Partial<FormField> => {
  const { factory, id, fieldset, required, values, ...rest } = settings;
  const data: Partial<FormField> = { ...rest };
  NUMERIC_SETTINGS.forEach((name) => {
    if (!(name in data)) return;
    const value = data[name];
    const number =
      value === '' || value === null || value === undefined
        ? NaN
        : Number(value);
    data[name] = Number.isNaN(number) ? undefined : number;
  });
  if (values !== undefined) {
    const lines = splitLines(values);
    data.values = lines;
    data.choices = lines.map((line) => [line, line]);
  }
  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );
};

/** The settings of a field of the form, for its form in the builder. */
export const getFieldSettings = (
  schema: FormSchema,
  id: string,
): FieldSettings => {
  const field = schema.properties[id] ?? {};
  const { choices, values, ...rest } = field;
  const lines = values ?? choices?.map(([value]) => value);
  return {
    ...rest,
    id,
    factory: getFactory(field),
    fieldset: schema.fieldsets.find(({ fields }) => fields.includes(id))?.id,
    required: !!schema.required?.includes(id),
    ...(lines ? { values: lines.join('\n') } : {}),
  };
};

const withField = (
  fieldsets: FormFieldset[],
  fieldsetId: string | undefined,
  id: string,
): FormFieldset[] => {
  const target =
    fieldsets.find((fieldset) => fieldset.id === fieldsetId) ?? fieldsets[0];
  return fieldsets.map((fieldset) =>
    fieldset === target
      ? { ...fieldset, fields: [...fieldset.fields, id] }
      : fieldset,
  );
};

const withoutField = (fieldsets: FormFieldset[], id: string): FormFieldset[] =>
  fieldsets.map((fieldset) => ({
    ...fieldset,
    fields: fieldset.fields.filter((field) => field !== id),
  }));

const withRequired = (
  required: string[] | undefined,
  id: string,
  isRequired?: boolean,
): string[] => [
  ...(required ?? []).filter((field) => field !== id),
  ...(isRequired ? [id] : []),
];

/** Add a field at the end of a fieldset, the first one by default. */
export const addField = (
  schema: FormSchema,
  settings: FieldSettings,
): FormSchema => {
  const factory = settings.factory ?? 'label_text_field';
  const id = slugifyId(
    settings.id || settings.title || '',
    Object.keys(schema.properties),
  );
  return {
    ...schema,
    fieldsets: withField(schema.fieldsets, settings.fieldset, id),
    properties: {
      ...schema.properties,
      [id]: {
        id,
        ...(INITIAL_DATA[factory as FieldFactoryName] ?? { type: 'string' }),
        factory,
        ...toFieldData(settings),
      },
    },
    required: withRequired(schema.required, id, settings.required),
  };
};

/**
 * Change the settings of a field: also its id, which another field may not
 * have, and the fieldset it is in.
 */
export const editField = (
  schema: FormSchema,
  id: string,
  settings: FieldSettings,
): FormSchema => {
  const others = Object.keys(schema.properties).filter((other) => other !== id);
  const wanted = settings.id || id;
  const newId = wanted === id ? id : slugifyId(wanted, others);
  const current = schema.fieldsets.find(({ fields }) => fields.includes(id));
  const moves =
    settings.fieldset &&
    settings.fieldset !== current?.id &&
    schema.fieldsets.some((fieldset) => fieldset.id === settings.fieldset);
  const fieldsets = moves
    ? withField(withoutField(schema.fieldsets, id), settings.fieldset, newId)
    : schema.fieldsets.map((fieldset) => ({
        ...fieldset,
        fields: fieldset.fields.map((field) => (field === id ? newId : field)),
      }));
  const field: FormField = {
    ...schema.properties[id],
    ...toFieldData(settings),
    id: newId,
  };
  // A setting that the editor emptied goes away.
  Object.entries(settings).forEach(([name, value]) => {
    if (value === undefined || value === null || value === '') {
      delete field[name];
    }
  });
  return {
    ...schema,
    fieldsets,
    // The field keeps its place among the properties.
    properties: Object.fromEntries(
      Object.entries(schema.properties).map(([key, value]) =>
        key === id ? [newId, field] : [key, value],
      ),
    ),
    required: withRequired(
      (schema.required ?? []).filter((other) => other !== id),
      newId,
      settings.required,
    ),
  };
};

/** Remove a field from the form. */
export const removeField = (schema: FormSchema, id: string): FormSchema => {
  const { [id]: removed, ...properties } = schema.properties;
  return {
    ...schema,
    fieldsets: withoutField(schema.fieldsets, id),
    properties,
    required: withRequired(schema.required, id),
  };
};

const move = <T>(items: T[], from: number, to: number): T[] => {
  if (from < 0 || to < 0 || from >= items.length || to >= items.length) {
    return items;
  }
  const result = [...items];
  const [item] = result.splice(from, 1);
  result.splice(to, 0, item);
  return result;
};

/** Move a field to another position of its fieldset. */
export const moveField = (
  schema: FormSchema,
  id: string,
  position: number,
): FormSchema => ({
  ...schema,
  fieldsets: schema.fieldsets.map((fieldset) => {
    const index = fieldset.fields.indexOf(id);
    return index < 0
      ? fieldset
      : { ...fieldset, fields: move(fieldset.fields, index, position) };
  }),
});

/** Add a fieldset at the end of the form. */
export const addFieldset = (schema: FormSchema, title: string): FormSchema => ({
  ...schema,
  fieldsets: [
    ...schema.fieldsets,
    {
      id: slugifyId(
        title,
        schema.fieldsets.map((fieldset) => fieldset.id),
      ),
      title,
      fields: [],
    },
  ],
});

/** Change the title of a fieldset. */
export const renameFieldset = (
  schema: FormSchema,
  id: string,
  title: string,
): FormSchema => ({
  ...schema,
  fieldsets: schema.fieldsets.map((fieldset) =>
    fieldset.id === id ? { ...fieldset, title } : fieldset,
  ),
});

/** Move a fieldset to another position of the form. */
export const moveFieldset = (
  schema: FormSchema,
  id: string,
  position: number,
): FormSchema => ({
  ...schema,
  fieldsets: move(
    schema.fieldsets,
    schema.fieldsets.findIndex((fieldset) => fieldset.id === id),
    position,
  ),
});

/** Remove a fieldset and its fields. A form always keeps one fieldset. */
export const removeFieldset = (schema: FormSchema, id: string): FormSchema => {
  const fieldset = schema.fieldsets.find((item) => item.id === id);
  if (!fieldset) return schema;
  const emptied = fieldset.fields.reduce(removeField, schema);
  const fieldsets = emptied.fieldsets.filter((item) => item.id !== id);
  return {
    ...emptied,
    fieldsets: fieldsets.length ? fieldsets : emptySchema().fieldsets,
  };
};

/** Add a copy of a field right after it. */
export const duplicateField = (schema: FormSchema, id: string): FormSchema => {
  const { id: _id, ...settings } = getFieldSettings(schema, id);
  const copied = addField(schema, settings);
  const copy = Object.keys(copied.properties).find(
    (name) => !(name in schema.properties),
  );
  const index =
    schema.fieldsets
      .find(({ fields }) => fields.includes(id))
      ?.fields.indexOf(id) ?? -1;
  return copy && index >= 0 ? moveField(copied, copy, index + 1) : copied;
};
