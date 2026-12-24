import { describe, expect, it } from 'vitest';
import { isAcceptedFile, validateField, validateForm } from './validation';

const file = {
  data: '',
  encoding: 'base64',
  'content-type': 'application/pdf',
  filename: 'CV.PDF',
  size: 2048,
};

describe('validateField', () => {
  it.each([
    [{}, '', true, { code: 'required' }],
    [{}, [], true, { code: 'required' }],
    [{}, '', false, undefined],
    [{}, 0, true, undefined],
    [{ type: 'boolean' }, false, true, { code: 'unchecked' }],
    [{ type: 'boolean' }, undefined, true, { code: 'unchecked' }],
    [{ type: 'boolean' }, true, true, undefined],
    [{ type: 'boolean' }, false, false, undefined],
    [{ factory: 'label_email' }, 'ada', false, { code: 'email' }],
    [{ factory: 'label_email' }, 'ada@example.org', false, undefined],
    [{ minLength: '5' }, 'abc', false, { code: 'minLength', limit: 5 }],
    [{ maxLength: 2 }, 'abc', false, { code: 'maxLength', limit: 2 }],
    [{ minLength: '' }, 'abc', false, undefined],
    [{ type: 'number', minimum: 5 }, 4, false, { code: 'minimum', limit: 5 }],
    [
      { type: 'integer', maximum: '5' },
      6,
      false,
      { code: 'maximum', limit: 5 },
    ],
    [{ size: 1024 }, file, false, { code: 'fileSize', limit: 1024 }],
    [{ size: 4096, accept: '.pdf' }, file, false, undefined],
    [
      { accept: 'image/*' },
      file,
      false,
      { code: 'fileType', limit: 'image/*' },
    ],
  ])('checks %j with %j (required: %j)', (field, value, required, expected) => {
    expect(validateField(field, value, required)).toEqual(expected);
  });
});

describe('isAcceptedFile', () => {
  it.each([
    [undefined, true],
    ['', true],
    ['*', true],
    ['.pdf', true],
    ['.doc, .pdf', true],
    ['application/pdf', true],
    ['application/*', true],
    ['image/png', false],
    ['.doc', false],
  ])('with accept=%j is %j', (accept, expected) => {
    expect(isAcceptedFile(file, accept)).toBe(expected);
  });
});

describe('validateForm', () => {
  it('lists the errors by field, without the captcha', () => {
    const schema = {
      fieldsets: [
        {
          id: 'default',
          title: 'Default',
          fields: ['name', 'email', 'missing', 'captchaWidget'],
        },
      ],
      properties: {
        name: {},
        email: { factory: 'label_email' },
        captchaWidget: {},
      },
      required: ['name', 'captchaWidget'],
    };
    expect(validateForm(schema, { email: 'ada' })).toEqual({
      name: { code: 'required' },
      email: { code: 'email' },
    });
    expect(validateForm(schema, { name: 'Ada' })).toEqual({});
  });
});
