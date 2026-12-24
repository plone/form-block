import { describe, expect, it } from 'vitest';
import {
  emptySchema,
  getEmailFields,
  getFactory,
  moveCaptchaLast,
  normalizeSchema,
  withoutCaptcha,
} from './schema';
import type { FormSchema } from './types';

const schema: FormSchema = {
  fieldsets: [
    { id: 'default', title: 'Default', fields: ['captchaWidget', 'email'] },
    { id: 'more', title: 'More', fields: ['name'] },
  ],
  properties: {
    captchaWidget: { widget: 'honeypot' },
    captchaToken: {},
    email: { title: 'E-mail', factory: 'label_email' },
    name: {
      title: 'Name',
      factory: { value: 'label_text_field', label: 'Text' },
    },
  },
  required: ['name'],
};

describe('getFactory', () => {
  it('reads a name, a select option and no factory', () => {
    expect(getFactory({ factory: 'number' })).toBe('number');
    expect(getFactory(schema.properties.name)).toBe('label_text_field');
    expect(getFactory({})).toBeUndefined();
    expect(getFactory(undefined)).toBeUndefined();
  });
});

describe('normalizeSchema', () => {
  it('gives a complete schema for a block without one', () => {
    expect(normalizeSchema(undefined)).toEqual(emptySchema());
    expect(normalizeSchema({ fieldsets: [], properties: {} })).toEqual(
      emptySchema(),
    );
  });

  it('removes `required` from the fields and leaves the input alone', () => {
    const input = {
      ...schema,
      properties: { name: { title: 'Name', required: true } },
    };
    expect(normalizeSchema(input).properties.name).toEqual({ title: 'Name' });
    expect(input.properties.name.required).toBe(true);
  });
});

describe('the fields of the captcha', () => {
  it('moves the captcha to the end of its fieldset', () => {
    const { fieldsets } = moveCaptchaLast(schema);
    expect(fieldsets[0].fields).toEqual(['email', 'captchaWidget']);
    expect(fieldsets[1].fields).toEqual(['name']);
  });

  it('takes the captcha out', () => {
    const result = withoutCaptcha(schema);
    expect(result.fieldsets[0].fields).toEqual(['email']);
    expect(Object.keys(result.properties)).toEqual(['email', 'name']);
  });
});

describe('getEmailFields', () => {
  it('lists the email fields with their titles', () => {
    expect(getEmailFields(schema)).toEqual([['email', 'E-mail']]);
    expect(
      getEmailFields({ properties: { contact: { factory: 'Email' } } }),
    ).toEqual([['contact', 'contact']]);
    expect(getEmailFields(undefined)).toEqual([]);
  });
});
