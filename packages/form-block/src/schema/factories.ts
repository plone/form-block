/** The field types of a form, in the order the form builder lists them. */
export const FIELD_FACTORIES = [
  'label_text_field',
  'textarea',
  'label_email',
  'number',
  'label_choice_field',
  'radio_group',
  'checkbox_group',
  'label_boolean_field',
  'label_date_field',
  'label_datetime_field',
  'time',
  'File Upload',
  'static_text',
  'hidden',
] as const;

export type FieldFactoryName = (typeof FIELD_FACTORIES)[number];
