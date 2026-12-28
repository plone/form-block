import { describe, expect, it } from 'vitest';
import type { FormSchema } from '@plone/form-block';
import { summaryHTML } from './summary';

const labels = { yes: 'Yes', no: 'No' };

const schema: FormSchema = {
  fieldsets: [{ id: 'default', title: 'Default', fields: ['name', 'agree'] }],
  properties: {
    name: { title: 'Name', factory: 'label_text_field', type: 'string' },
    agree: { title: 'Agree', factory: 'label_boolean_field', type: 'boolean' },
  },
  required: ['name'],
};

describe('summaryHTML', () => {
  it('escapes everything the visitor typed', () => {
    expect(
      summaryHTML(schema, { name: '<img src=x>', agree: true }, 'en', labels),
    ).toBe(
      '<dl><dt>Name</dt><dd>&lt;img src=x&gt;</dd><dt>Agree</dt><dd>Yes</dd></dl>',
    );
    expect(summaryHTML(schema, {}, 'en', labels)).toBe('');
  });
});
