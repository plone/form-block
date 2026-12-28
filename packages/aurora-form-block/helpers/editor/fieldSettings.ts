import { type FormSchema } from '@plone/form-block';
import {
  getFactorySettings,
  type FieldSettings,
} from '@plone/form-block/editor';
import type {
  ItemSchema,
  ObjectListItem,
} from '@plone/cmsui/components/ObjectListWidget/objectList';
import { asList, asText } from '../shared/fields';

type Translate = (key: string, options?: Record<string, unknown>) => string;

/** The key of a field type in the translations: `File Upload` is `file_upload`. */
const factoryKey = (factory: string) =>
  factory.toLowerCase().replace(/\W+/g, '_');

/** The name of a field type, for the editor. */
export const factoryTitle = (factory: string, t: Translate): string =>
  t(`formBlock.factories.${factoryKey(factory)}`, { defaultValue: factory });

/** The default value, edited in the way that fits the type of the field. */
const defaultSetting = (settings: FieldSettings): Record<string, unknown> => {
  switch (settings.factory) {
    case 'textarea':
    case 'checkbox_group':
      return { widget: 'textarea' };
    case 'static_text':
      return { widget: 'richtext' };
    case 'label_email':
      return { widget: 'email' };
    case 'number':
      return { type: 'number' };
    case 'label_boolean_field':
      return { type: 'boolean' };
    case 'label_date_field':
      return { widget: 'date' };
    case 'label_datetime_field':
      return { widget: 'datetime' };
    case 'label_choice_field':
    case 'radio_group':
      return {
        choices: asList(settings.values).map((value) => [value, value]),
      };
    default:
      return {};
  }
};

/** The field types that take no answer, so they can't be required. */
const NEVER_REQUIRED = ['static_text', 'hidden'];

/**
 * The schema of the settings of a field, for the dialog of the form builder.
 * What it asks for depends on the type of the field.
 */
export const fieldSettingsSchema = (
  form: FormSchema,
  settings: FieldSettings,
  t: Translate,
): ItemSchema => {
  const factory = settings.factory ?? 'label_text_field';
  const isText = factory === 'static_text';
  const own = getFactorySettings(factory);
  const field = (name: string, extra: Record<string, unknown> = {}) => ({
    title: t(`formBlock.field.${name}`),
    ...extra,
  });
  return {
    title: factoryTitle(factory, t),
    fieldsets: [
      {
        id: 'default',
        title: t('formBlock.builder.field'),
        fields: [
          'title',
          ...(isText ? [] : ['description']),
          ...own,
          ...(NEVER_REQUIRED.includes(factory) ? [] : ['required']),
          ...(form.fieldsets.length > 1 ? ['fieldset'] : []),
        ],
      },
      {
        id: 'advanced',
        title: t('formBlock.builder.advanced'),
        fields: ['id', ...(isText ? [] : ['queryParameterName'])],
      },
    ],
    properties: {
      title: field('title'),
      description: field('description', { widget: 'textarea' }),
      values: field('values', {
        widget: 'textarea',
        description: t('formBlock.field.values_description'),
      }),
      default: field(isText ? 'text' : 'default', {
        ...defaultSetting(settings),
        ...(factory === 'checkbox_group'
          ? { description: t('formBlock.field.values_description') }
          : {}),
        ...(factory === 'time' ? { placeholder: '09:30' } : {}),
      }),
      placeholder: field('placeholder'),
      minLength: field('minLength', { type: 'integer' }),
      maxLength: field('maxLength', { type: 'integer' }),
      size: field('size', { type: 'integer' }),
      accept: field('accept', {
        description: t('formBlock.field.accept_description'),
      }),
      required: field('required', { type: 'boolean' }),
      fieldset: field('fieldset', {
        choices: form.fieldsets.map(({ id, title }) => [id, title]),
      }),
      id: field('id', { description: t('formBlock.field.id_description') }),
      queryParameterName: field('queryParameterName', {
        description: t('formBlock.field.queryParameterName_description'),
      }),
    },
    required: ['title'],
  } as ItemSchema;
};

/** The settings of a field as the dialog edits them, and back. */
export const toItem = (
  settings: FieldSettings,
  key: string,
): ObjectListItem => ({
  ...settings,
  // The dialog edits the choices of the default as a text.
  ...(Array.isArray(settings.default)
    ? { default: settings.default.map(asText).join('\n') }
    : {}),
  '@id': key,
});

export const fromItem = ({
  '@id': _key,
  ...settings
}: ObjectListItem): FieldSettings => settings as FieldSettings;
