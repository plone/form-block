/** The forms of the acceptance tests, the same for Volto and Plone Aurora. */
import type { Page } from '@playwright/test';
import { createContent } from './content';

type Fields = Record<string, Record<string, unknown>>;

const choices = (...values: string[]) => ({
  values,
  choices: values.map((value) => [value, value]),
});

/** A `schemaForm` block with some fields, and the settings of a test. */
export const formBlock = (
  properties: Fields,
  settings: Record<string, unknown> = {},
  required: string[] = [],
) => ({
  '@type': 'schemaForm',
  title: 'Contact us',
  submit_label: 'Send',
  success: 'Thank you!',
  thankyou: 'Your answers: ${formfields}',
  sender: 'noreply@plone.org',
  sender_name: 'Plone',
  store: true,
  data_wipe: -1,
  schema: {
    fieldsets: [
      { id: 'default', title: 'Default', fields: Object.keys(properties) },
    ],
    properties: Object.fromEntries(
      Object.entries(properties).map(([id, field]) => [id, { id, ...field }]),
    ),
    required,
  },
  ...settings,
});

export const contactFields: Fields = {
  name: { title: 'Name', factory: 'label_text_field', type: 'string' },
  email: {
    title: 'Email',
    factory: 'label_email',
    type: 'string',
    widget: 'email',
  },
};

/** The field types that a test fills in. */
export const manyFields: Fields = {
  ...contactFields,
  message: {
    title: 'Message',
    factory: 'textarea',
    type: 'string',
    widget: 'textarea',
  },
  ticket: {
    title: 'Ticket',
    factory: 'radio_group',
    type: 'string',
    widget: 'radio_group',
    ...choices('In person', 'Online'),
  },
  topics: {
    title: 'Topics',
    factory: 'checkbox_group',
    type: 'array',
    widget: 'checkbox_group',
    ...choices('Volto', 'Aurora'),
  },
  people: { title: 'People', factory: 'number', type: 'number' },
  agree: {
    title: 'I agree',
    factory: 'label_boolean_field',
    type: 'boolean',
  },
  source: {
    title: 'Source',
    factory: 'hidden',
    type: 'string',
    widget: 'hidden',
    default: 'website',
  },
};

/** A published page with a form, as Volto stores it. */
export const createVoltoForm = (
  page: Page,
  block: Record<string, unknown>,
  id = 'form-page',
) =>
  createContent(page, {
    contentType: 'Document',
    contentId: id,
    contentTitle: 'A page with a form',
    transition: 'publish',
    bodyModifier: (body) => ({
      ...body,
      blocks: { title: { '@type': 'title' }, 'the-form': block },
      blocks_layout: { items: ['title', 'the-form'] },
    }),
  });
