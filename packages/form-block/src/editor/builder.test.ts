import { describe, expect, it } from 'vitest';
import {
  duplicateField,
  addField,
  addFieldset,
  editField,
  getFactorySettings,
  getFieldSettings,
  moveField,
  moveFieldset,
  removeField,
  removeFieldset,
  renameFieldset,
  slugifyId,
} from './builder';
import { FIELD_FACTORIES } from '../schema/factories';
import { emptySchema } from '../schema/schema';
import type { FormSchema } from '../schema/types';

const schema = (): FormSchema => ({
  fieldsets: [
    { id: 'default', title: 'Default', fields: ['name', 'email'] },
    { id: 'more', title: 'More', fields: ['country'] },
  ],
  properties: {
    name: { id: 'name', title: 'Name', type: 'string', minLength: 2 },
    email: { id: 'email', title: 'E-mail', factory: 'label_email' },
    country: {
      id: 'country',
      title: 'Country',
      factory: 'label_choice_field',
      choices: [
        ['Brazil', 'Brazil'],
        ['Spain', 'Spain'],
      ],
    },
  },
  required: ['email'],
});

const frozen = () => {
  const freeze = (value: unknown) => {
    if (value && typeof value === 'object') {
      Object.values(value).forEach(freeze);
      Object.freeze(value);
    }
    return value;
  };
  return freeze(schema()) as FormSchema;
};

const fieldsOf = (form: FormSchema, id = 'default') =>
  form.fieldsets.find((fieldset) => fieldset.id === id)?.fields;

describe('slugifyId', () => {
  it.each([
    ['Your name?', 'your_name'],
    ['Endereço de e-mail', 'endereco_de_e_mail'],
    ['???', 'field'],
  ])('makes an id from %j', (text, id) => {
    expect(slugifyId(text)).toBe(id);
  });

  it('makes a free id', () => {
    expect(slugifyId('Name', ['name', 'name_1'])).toBe('name_2');
  });
});

describe('addField', () => {
  it.each(FIELD_FACTORIES)('adds a %s field', (factory) => {
    const result = addField(emptySchema(), { factory, title: 'New' });
    expect(fieldsOf(result)).toEqual(['new']);
    expect(result.properties.new).toMatchObject({ id: 'new', factory });
    expect(result.properties.new.type).toBeTruthy();
  });

  it('stores choices as Volto does', () => {
    const { properties } = addField(emptySchema(), {
      factory: 'radio_group',
      title: 'Size',
      values: 'S\n M \n\nL',
    });
    expect(properties.size).toEqual({
      id: 'size',
      title: 'Size',
      type: 'string',
      widget: 'radio_group',
      factory: 'radio_group',
      values: ['S', 'M', 'L'],
      choices: [
        ['S', 'S'],
        ['M', 'M'],
        ['L', 'L'],
      ],
    });
  });

  it('adds to a fieldset, as required, with a free id', () => {
    const result = addField(frozen(), {
      title: 'Name',
      fieldset: 'more',
      required: true,
      maxLength: '10',
      minLength: '',
    });
    expect(fieldsOf(result, 'more')).toEqual(['country', 'name_1']);
    expect(result.required).toEqual(['email', 'name_1']);
    expect(result.properties.name_1.maxLength).toBe(10);
    expect(result.properties.name_1).not.toHaveProperty('minLength');
    expect(result.properties.name_1).not.toHaveProperty('fieldset');
  });
});

describe('editField', () => {
  it('gives the settings back as it got them', () => {
    const settings = getFieldSettings(schema(), 'country');
    expect(settings).toMatchObject({
      id: 'country',
      fieldset: 'more',
      required: false,
      values: 'Brazil\nSpain',
    });
    const result = editField(frozen(), 'country', settings);
    expect(result.properties.country.choices).toEqual(
      schema().properties.country.choices,
    );
    expect(result.fieldsets).toEqual(schema().fieldsets);
  });

  it('renames a field in place, everywhere', () => {
    const result = editField(frozen(), 'email', {
      id: 'contact',
      title: 'Contact',
      required: true,
    });
    expect(fieldsOf(result)).toEqual(['name', 'contact']);
    expect(Object.keys(result.properties)).toEqual([
      'name',
      'contact',
      'country',
    ]);
    expect(result.properties.contact.id).toBe('contact');
    expect(result.required).toEqual(['contact']);
  });

  it('does not take the id of another field', () => {
    const result = editField(frozen(), 'email', { id: 'name' });
    expect(fieldsOf(result)).toEqual(['name', 'name_1']);
  });

  it('keeps an id that it would not make itself', () => {
    const form = addField(emptySchema(), { title: 'x' });
    const legacy: FormSchema = {
      ...form,
      fieldsets: [{ id: 'default', title: 'Default', fields: ['E-mail'] }],
      properties: { 'E-mail': { title: 'E-mail' } },
    };
    const result = editField(legacy, 'E-mail', { id: 'E-mail', title: 'Mail' });
    expect(Object.keys(result.properties)).toEqual(['E-mail']);
  });

  it('moves a field to another fieldset', () => {
    const result = editField(frozen(), 'name', {
      id: 'name',
      fieldset: 'more',
    });
    expect(fieldsOf(result)).toEqual(['email']);
    expect(fieldsOf(result, 'more')).toEqual(['country', 'name']);
  });

  it('removes a setting that was emptied, and `required`', () => {
    const result = editField(frozen(), 'name', {
      title: 'Name',
      minLength: '',
    });
    expect(result.properties.name).not.toHaveProperty('minLength');
    expect(editField(frozen(), 'email', {}).required).toEqual([]);
  });
});

describe('fields', () => {
  it('removes a field everywhere', () => {
    const result = removeField(frozen(), 'email');
    expect(fieldsOf(result)).toEqual(['name']);
    expect(result.properties).not.toHaveProperty('email');
    expect(result.required).toEqual([]);
  });

  it('moves a field inside its fieldset', () => {
    expect(fieldsOf(moveField(frozen(), 'name', 1))).toEqual(['email', 'name']);
    expect(fieldsOf(moveField(frozen(), 'name', 5))).toEqual(['name', 'email']);
    expect(fieldsOf(moveField(frozen(), 'name', -1))).toEqual([
      'name',
      'email',
    ]);
  });

  it('knows the settings of each type', () => {
    expect(getFactorySettings('File Upload')).toEqual(['size', 'accept']);
    expect(getFactorySettings('unknown')).toEqual(
      getFactorySettings('label_text_field'),
    );
  });
});

describe('fieldsets', () => {
  it('adds one with a free id', () => {
    const result = addFieldset(frozen(), 'More');
    expect(result.fieldsets[2]).toEqual({
      id: 'more_1',
      title: 'More',
      fields: [],
    });
  });

  it('renames and moves', () => {
    expect(renameFieldset(frozen(), 'more', 'Extra').fieldsets[1].title).toBe(
      'Extra',
    );
    expect(
      moveFieldset(frozen(), 'more', 0).fieldsets.map(({ id }) => id),
    ).toEqual(['more', 'default']);
  });

  it('removes one with its fields, and never the last', () => {
    const one = removeFieldset(frozen(), 'default');
    expect(Object.keys(one.properties)).toEqual(['country']);
    expect(one.required).toEqual([]);
    expect(removeFieldset(one, 'more')).toEqual(emptySchema());
    expect(removeFieldset(frozen(), 'other')).toEqual(schema());
  });
});

describe('duplicateField', () => {
  it('adds a copy after the field, with an id of its own', () => {
    let schema = emptySchema();
    schema = addField(schema, {
      title: 'Colour',
      factory: 'radio_group',
      values: 'Red\nBlue',
      required: true,
    });
    schema = addField(schema, { title: 'Name' });
    const copied = duplicateField(schema, 'colour');
    expect(copied.fieldsets[0].fields).toEqual(['colour', 'colour_1', 'name']);
    expect(copied.properties.colour_1).toEqual({
      ...schema.properties.colour,
      id: 'colour_1',
    });
    expect(copied.required).toContain('colour_1');
    expect(Object.keys(schema.properties)).toEqual(['colour', 'name']);
  });
});
