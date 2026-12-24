import {
  Checkboxes,
  Choice,
  DateInput,
  DateTimeInput,
  Email,
  FileUpload,
  Hidden,
  Number,
  Radios,
  StaticText,
  Text,
  Textarea,
  TimeInput,
  YesNo,
} from './fields';
import type { FormFieldComponent } from './types';

/**
 * The component of each field type. A project changes one, or adds a field
 * type, in `config.blocks.blocksConfig.schemaForm.fieldComponents`.
 */
export const fieldComponents: Record<string, FormFieldComponent> = {
  label_text_field: Text,
  textarea: Textarea,
  label_email: Email,
  number: Number,
  label_choice_field: Choice,
  radio_group: Radios,
  checkbox_group: Checkboxes,
  label_boolean_field: YesNo,
  label_date_field: DateInput,
  label_datetime_field: DateTimeInput,
  time: TimeInput,
  'File Upload': FileUpload,
  static_text: StaticText,
  hidden: Hidden,
};

export type { FormFieldComponent, FormFieldProps } from './types';
