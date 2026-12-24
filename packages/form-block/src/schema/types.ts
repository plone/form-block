/** The names of a field type: older forms hold the whole select option. */
export type FieldFactory = string | { value: string; label?: string };

/** One field of a form, a property of its JSON schema. */
export interface FormField {
  id?: string;
  title?: string;
  description?: string;
  type?: string;
  factory?: FieldFactory;
  widget?: string;
  default?: unknown;
  placeholder?: string;
  queryParameterName?: string;
  choices?: Array<[string, string]>;
  values?: string[];
  minLength?: number | string;
  maxLength?: number | string;
  minimum?: number | string;
  maximum?: number | string;
  /** The maximum size of a file, in bytes. */
  size?: number | string;
  /** The file types a file field takes. */
  accept?: string;
  captcha_props?: CaptchaProps;
  [key: string]: unknown;
}

export interface FormFieldset {
  id: string;
  title: string;
  fields: string[];
  [key: string]: unknown;
}

/** The schema of a form, as the block stores it in `schema`. */
export interface FormSchema {
  fieldsets: FormFieldset[];
  properties: Record<string, FormField>;
  required?: string[];
  [key: string]: unknown;
}

/** What the backend tells the captcha widget. */
export interface CaptchaProps {
  provider?: string;
  public_key?: string;
  [key: string]: unknown;
}

/** The data of a `schemaForm` block. */
export interface FormBlockData {
  title?: string;
  description?: string;
  schema?: FormSchema;
  submit_label?: string;
  show_cancel?: boolean;
  cancel_label?: string;
  captcha?: string;
  captcha_props?: CaptchaProps;
  forward_user_to?: Array<{ '@id': string }>;
  success?: string;
  thankyou?: string;
  send?: boolean;
  send_confirmation?: boolean;
  confirmation_recipients?: string;
  store?: boolean;
  data_wipe?: number;
  [key: string]: unknown;
}

export type FormValues = Record<string, unknown>;

/** A file, as a form submits it. */
export interface FileValue {
  data: string;
  encoding: string;
  'content-type': string;
  filename: string;
  size?: number;
}
