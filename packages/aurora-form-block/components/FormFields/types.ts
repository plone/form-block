import type { ComponentType } from 'react';
import type { FormField } from '@plone/form-block';

/** What the component of a field type gets. */
export interface FormFieldProps {
  /** The id of the field in the form. */
  id: string;
  field: FormField;
  value: unknown;
  onChange: (value: unknown) => void;
  isRequired?: boolean;
  isDisabled?: boolean;
  /** What is wrong with the value, in the language of the visitor. */
  errorMessage?: string;
}

export type FormFieldComponent = ComponentType<FormFieldProps>;
