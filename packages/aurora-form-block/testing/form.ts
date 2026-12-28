/** A form for the tests and the stories. */
import type { FormBlockData } from '@plone/form-block';

const choices = (...values: string[]) => ({
  values,
  choices: values.map((value): [string, string] => [value, value]),
});

/** A form with every type of field, in two fieldsets. */
export const everyField: FormBlockData = {
  title: 'Join the workshop',
  description: 'Tell us who you are and what you need.',
  schema: {
    fieldsets: [
      {
        id: 'default',
        title: 'About you',
        fields: ['name', 'email', 'about', 'experience', 'ticket', 'topics'],
      },
      {
        id: 'visit',
        title: 'Your visit',
        fields: [
          'sessions',
          'agree',
          'intro',
          'people',
          'arrival',
          'dinner',
          'call',
          'poster',
          'source',
        ],
      },
    ],
    required: ['name', 'agree'],
    properties: {
      name: { title: 'Name', factory: 'label_text_field', type: 'string' },
      email: { title: 'Email', factory: 'label_email', type: 'string' },
      about: { title: 'About you', factory: 'textarea', type: 'string' },
      experience: {
        title: 'Experience',
        factory: 'label_choice_field',
        type: 'string',
        ...choices('None yet', 'One year'),
      },
      ticket: {
        title: 'Ticket',
        factory: 'radio_group',
        type: 'string',
        default: 'In person',
        ...choices('In person', 'Online'),
      },
      topics: {
        title: 'Topics',
        factory: 'checkbox_group',
        type: 'array',
        ...choices('Volto', 'Aurora', 'Backend'),
      },
      sessions: {
        title: 'Sessions',
        factory: 'checkbox_group',
        type: 'array',
        ...choices(
          'Theming',
          'Blocks',
          'Forms',
          'Search',
          'Testing',
          'Deployment',
        ),
      },
      agree: {
        title: 'I accept the code of conduct',
        factory: 'label_boolean_field',
        type: 'boolean',
      },
      intro: {
        title: 'Introduction',
        factory: 'static_text',
        type: 'object',
        default: { data: '<p>The venue opens at <strong>8:30</strong>.</p>' },
      },
      people: {
        title: 'Number of people',
        factory: 'number',
        type: 'number',
        default: 1,
      },
      arrival: {
        title: 'Arrival',
        factory: 'label_date_field',
        type: 'string',
        default: '2026-05-04',
      },
      dinner: {
        title: 'Dinner',
        factory: 'label_datetime_field',
        type: 'string',
      },
      call: { title: 'Best time to call', factory: 'time', type: 'string' },
      poster: {
        title: 'Poster',
        factory: 'File Upload',
        type: 'object',
        accept: '.pdf',
      },
      source: {
        title: 'Source',
        factory: 'hidden',
        type: 'string',
        default: 'website',
      },
    },
  },
  submit_label: 'Join',
  show_cancel: true,
  cancel_label: 'Start over',
  success: 'You are in.',
  thankyou: 'See you there, ${name}! ${formfields}',
};

/** A short form. */
export const shortForm: FormBlockData = {
  title: 'Contact us',
  schema: {
    fieldsets: [
      { id: 'default', title: 'Default', fields: ['name', 'message'] },
    ],
    required: ['name'],
    properties: {
      name: { title: 'Name', factory: 'label_text_field', type: 'string' },
      message: { title: 'Message', factory: 'textarea', type: 'string' },
    },
  },
  store: true,
};
