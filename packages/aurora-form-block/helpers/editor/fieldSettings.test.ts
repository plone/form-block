import { describe, expect, it } from 'vitest';
import type { FormSchema } from '@plone/form-block';
import {
  factoryTitle,
  fieldSettingsSchema,
  fromItem,
  toItem,
} from './fieldSettings';
import { translate } from '../shared/i18n';

const schema: FormSchema = {
  fieldsets: [{ id: 'default', title: 'Default', fields: ['name', 'agree'] }],
  properties: {
    name: { title: 'Name', factory: 'label_text_field', type: 'string' },
    agree: { title: 'Agree', factory: 'label_boolean_field', type: 'boolean' },
  },
  required: ['name'],
};

describe('field settings', () => {
  const t = (key: string, options?: Record<string, unknown>) =>
    String(options?.defaultValue ?? key);
  const settings = (factory: string, form = schema) =>
    fieldSettingsSchema(form, { factory, values: 'a\nb' }, t);
  const fields = (factory: string, form = schema) =>
    settings(factory, form).fieldsets.flatMap((fieldset) => fieldset.fields);

  it('asks for what fits the type of the field', () => {
    expect(fields('label_text_field')).toEqual(
      expect.arrayContaining(['minLength', 'maxLength', 'placeholder']),
    );
    expect(fields('radio_group')).toContain('values');
    expect(fields('File Upload')).toEqual(
      expect.arrayContaining(['size', 'accept']),
    );
    expect(fields('number')).not.toContain('placeholder');
  });

  it('does not ask whether a field without an answer is required', () => {
    expect(fields('label_text_field')).toContain('required');
    expect(fields('static_text')).not.toContain('required');
    expect(fields('hidden')).not.toContain('required');
  });

  it('offers the choices as the default', () => {
    expect(settings('radio_group').properties.default.choices).toEqual([
      ['a', 'a'],
      ['b', 'b'],
    ]);
  });

  it('asks for the fieldset only when there are several', () => {
    expect(fields('number')).not.toContain('fieldset');
    const two = {
      ...schema,
      fieldsets: [
        ...schema.fieldsets,
        { id: 'more', title: 'More', fields: [] },
      ],
    };
    expect(fields('number', two)).toContain('fieldset');
    expect(settings('number', two).properties.fieldset.choices).toEqual([
      ['default', 'Default'],
      ['more', 'More'],
    ]);
  });

  it('names a field type of a project by its own name', () => {
    expect(translate('formBlock.factories.file_upload')).toBe('File');
    expect(factoryTitle('My type', t)).toBe('My type');
  });

  it('gives the dialog an item, and reads it back without its key', () => {
    const item = toItem({ id: 'topics', default: ['a', 'b'] }, 'topics');
    expect(item).toEqual({ '@id': 'topics', id: 'topics', default: 'a\nb' });
    expect(fromItem(item)).toEqual({ id: 'topics', default: 'a\nb' });
  });
});
