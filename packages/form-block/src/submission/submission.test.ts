import { describe, expect, it } from 'vitest';
import {
  getDefaultValues,
  getHoneypot,
  getInitialValues,
  getSummary,
  getUncheckedRequired,
  prepareSubmission,
} from './submission';
import type { FormField, FormSchema } from '../schema/types';

const form = (
  properties: Record<string, FormField>,
  required: string[] = [],
): FormSchema => ({
  fieldsets: [
    { id: 'default', title: 'Default', fields: Object.keys(properties) },
  ],
  properties,
  required,
});

describe('prepareSubmission', () => {
  it('orders the answers as in the form and leaves out what is not in it', () => {
    const schema = form({ name: {}, email: {} });
    const result = prepareSubmission(schema, {
      other: 'x',
      email: 'ada@example.org',
      name: 'Ada',
    });
    expect(Object.entries(result)).toEqual([
      ['name', 'Ada'],
      ['email', 'ada@example.org'],
    ]);
  });

  it('leaves out empty answers and fields that take none', () => {
    const schema = form({
      a: {},
      b: {},
      c: {},
      text: { factory: 'static_text' },
    });
    const values = { a: null, b: undefined, c: '', text: 'Hello' };
    expect(prepareSubmission(schema, values)).toEqual({ c: '' });
  });

  it('takes other field types to leave out', () => {
    const schema = form({ note: { factory: 'custom' }, name: {} });
    expect(
      prepareSubmission(
        schema,
        { note: 'x', name: 'Ada' },
        { excludedFactories: ['custom'] },
      ),
    ).toEqual({ name: 'Ada' });
  });

  it.each([
    [{ factory: 'number' }, '42', 42],
    [{ factory: 'number' }, 1.5, 1.5],
    [{ factory: 'number' }, 0, 0],
    [{ factory: 'time' }, { hour: 9, minute: 5 }, '09:05'],
    [{ factory: 'time' }, '09:05', '09:05'],
    [{ factory: 'label_boolean_field' }, undefined, false],
    [{ type: 'boolean' }, true, true],
  ])('converts the answer of %j from %j to %j', (field, value, expected) => {
    expect(prepareSubmission(form({ field }), { field: value })).toEqual({
      field: expected,
    });
  });

  it('leaves out a number that the visitor deleted', () => {
    const schema = form({ age: { factory: 'number' } });
    expect(prepareSubmission(schema, { age: '' })).toEqual({});
  });

  it('sends the honeypot only when a bot filled it', () => {
    const schema = form({ name: {} });
    const options = { honeypot: 'protected_1' };
    expect(
      prepareSubmission(schema, { name: 'Bot', protected_1: 'spam' }, options),
    ).toEqual({ name: 'Bot', protected_1: 'spam' });
    // The backend refuses the field even when it is empty.
    expect(
      prepareSubmission(schema, { name: 'Ada', protected_1: '' }, options),
    ).toEqual({ name: 'Ada' });
  });
});

describe('getHoneypot', () => {
  it('is the field that the backend names, for that captcha only', () => {
    const captcha_props = { provider: 'protected_1' };
    expect(getHoneypot({ captcha: 'honeypot', captcha_props })).toBe(
      'protected_1',
    );
    expect(getHoneypot({ captcha: 'hcaptcha', captcha_props })).toBeUndefined();
    expect(getHoneypot({})).toBeUndefined();
  });
});

describe('getUncheckedRequired', () => {
  const schema = form(
    {
      terms: { title: 'Terms', type: 'boolean' },
      news: { title: 'News', factory: 'label_boolean_field' },
      name: { title: 'Name' },
    },
    ['terms', 'name'],
  );

  it('lists required checkboxes that are not checked, touched or not', () => {
    expect(getUncheckedRequired(schema, {})).toEqual(['Terms']);
    expect(getUncheckedRequired(schema, { terms: false })).toEqual(['Terms']);
    expect(getUncheckedRequired(schema, { terms: true })).toEqual([]);
  });
});

describe('getInitialValues', () => {
  const schema = form({
    name: {},
    topics: { factory: 'checkbox_group', default: 'Plone\r\n Python \n' },
    source: { queryParameterName: 'utm_source' },
  });

  it('splits the default of a checkbox group', () => {
    expect(getInitialValues(schema)).toEqual({ topics: ['Plone', 'Python'] });
  });

  it('prefers the draft to the default, and the query to the draft', () => {
    const draft = { name: 'Ada', topics: ['React'] };
    expect(getInitialValues(schema, { draft })).toEqual(draft);
    expect(
      getInitialValues(schema, { draft, query: { name: 'Grace' } }),
    ).toEqual({ ...draft, name: 'Grace' });
  });

  it('prefers the parameter of the field to its id', () => {
    const query = { source: 'id', utm_source: 'newsletter' };
    expect(getInitialValues(schema, { query }).source).toBe('newsletter');
    expect(getInitialValues(schema, { query: { source: 'id' } }).source).toBe(
      'id',
    );
  });
});

describe('getSummary', () => {
  it('leaves out files, hidden fields, the captcha and unknown fields', () => {
    const schema = form({
      name: { title: 'Name' },
      email: {},
      file: { type: 'object' },
      token: { factory: 'hidden' },
      captchaWidget: {},
    });
    const summary = getSummary(schema, {
      name: 'Ada',
      email: 'ada@example.org',
      file: {},
      token: 'x',
      captchaWidget: '8',
      protected_1: 'x',
    });
    expect(summary.map(({ title, value }) => [title, value])).toEqual([
      ['Name', 'Ada'],
      ['email', 'ada@example.org'],
    ]);
  });
});

describe('getDefaultValues', () => {
  it('gives the defaults, and leaves out the text to show', () => {
    const schema = {
      fieldsets: [],
      properties: {
        name: { factory: 'label_text_field', default: 'Ada' },
        empty: { factory: 'label_text_field', default: '' },
        none: { factory: 'label_text_field' },
        agree: { factory: 'label_boolean_field', default: false },
        topics: { factory: 'checkbox_group', default: 'a\n b ' },
        intro: { factory: 'static_text', default: { data: '<p>Hi</p>' } },
      },
    };
    expect(getDefaultValues(schema)).toEqual({
      name: 'Ada',
      agree: false,
      topics: ['a', 'b'],
    });
  });
});
