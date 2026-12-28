import { defineMessages, type MessageDescriptor } from 'react-intl';
import config from '@plone/volto/registry';
import mapValues from 'lodash/mapValues';
import type { BlockSchemaArgs, JSONSchema } from '@plone/types';
import { type FormBlockData } from '@plone/form-block';
import {
  applySettingsConditions,
  buildSettingsSchema,
  SETTINGS_DEFAULTS,
  type SettingsSchema,
} from '@plone/form-block/settings';
import type { SchemaFormConfig } from '@plone/volto-form-block/types/blocks';

const messages = defineMessages({
  form: {
    id: 'Form',
    defaultMessage: 'Form',
  },
  title: {
    id: 'Title',
    defaultMessage: 'Title',
  },
  description: {
    id: 'Description',
    defaultMessage: 'Description',
  },
  submit_label: {
    id: 'Submit button label',
    defaultMessage: 'Submit button label',
  },
  show_cancel: {
    id: 'Show cancel button',
    defaultMessage: 'Show cancel button',
  },
  cancel_label: {
    id: 'Cancel button label',
    defaultMessage: 'Cancel button label',
  },
  cancel: {
    id: 'Cancel',
    defaultMessage: 'Cancel',
  },
  submit: {
    id: 'Submit',
    defaultMessage: 'Submit',
  },
  captcha: {
    id: 'captcha',
    defaultMessage: 'Captcha provider',
  },
  send: {
    id: 'Send email to admin',
    defaultMessage: 'Send email to admin',
  },
  send_description: {
    id: 'send_description',
    defaultMessage:
      'When activated, an email will be sent to the admin recipients (see below) when a form is submitted',
  },
  recipients: {
    id: 'Admin email',
    defaultMessage: 'Admin email',
  },
  forward_user_to: {
    id: 'forward_user_to',
    defaultMessage: 'Forward user to',
  },
  forward_user_to_description: {
    id: 'forward_user_to_description',
    defaultMessage:
      'If a page is specified, the user will be directed there after submitting the form. The thank you message will not be displayed.',
  },
  success: {
    id: 'success',
    defaultMessage: 'Success message',
  },
  success_default: {
    id: 'success_default',
    defaultMessage: 'Thank you! You have submitted the following data:',
  },
  thankyou: {
    id: 'thankyou',
    defaultMessage: 'Thank you message',
  },
  thankyou_description: {
    id: 'thankyou_description',
    defaultMessage:
      "A text with simple formatting can be entered. Also it is possible to use variables; $'{field_id}' can be used to display the value of a field inside the form. The $'{formfields}' variable lists all form fields in a tabular view.",
  },
  recipients_description: {
    id: 'The email addresses the submitted form data will be sent to. Multiple email addresses can be entered separated by a semicolon.',
    defaultMessage:
      'The email addresses the submitted form data will be sent to. Multiple email addresses can be entered separated by a semicolon.',
  },
  bcc: {
    id: 'Blind copy',
    defaultMessage: 'Blind copy',
  },
  bcc_description: {
    id: 'The email addresses the submitted form data will be sent to as blind carbon copy. Multiple email addresses can be entered separated by a semicolon.',
    defaultMessage:
      'The email addresses the submitted form data will be sent to as blind carbon copy. Multiple email addresses can be entered separated by a semicolon.',
  },
  admin_info: {
    id: 'admin_info',
    defaultMessage: 'Admin info',
  },
  admin_info_description: {
    id: 'admin_info_description',
    defaultMessage:
      'This field can be used to store additional information which should only be displayed in the email sent to the administration email (not for the user email).',
  },
  http_headers: {
    id: 'http_headers',
    defaultMessage: 'HTTP Headers',
  },
  http_headers_description: {
    id: 'http_headers_description',
    defaultMessage:
      'HTTP headers to be included in the email sent to the administration email (not for the user email), one per line. Exemple: X-Forwarded-For, User-Agent, Referer. The values will be taken from the request headers.',
  },
  sender: {
    id: 'Sender',
    defaultMessage: 'Sender',
  },
  sender_description: {
    id: 'The email address of the sender',
    defaultMessage: 'The email address of the sender.',
  },
  sender_name: {
    id: 'Sender name',
    defaultMessage: 'Sender name',
  },
  sender_name_description: {
    id: 'The name of the sender',
    defaultMessage: 'The name of the sender.',
  },
  subject: {
    id: 'Subject',
    defaultMessage: 'Subject',
  },
  subject_description: {
    id: 'The subject used in the sent email.',
    defaultMessage: 'The subject used in the sent email.',
  },
  mail_header: {
    id: 'Email header',
    defaultMessage: 'Email header',
  },
  mail_header_description: {
    id: 'Text at the beginning of the email.',
    defaultMessage: 'Text at the beginning of the email.',
  },
  mail_footer: {
    id: 'Email footer',
    defaultMessage: 'Email footer',
  },
  mail_footer_description: {
    id: 'Text at the end of the email.',
    defaultMessage: 'Text at the end of the email.',
  },
  fieldset_store: {
    id: 'Store data',
    defaultMessage: 'Store data',
  },
  store: {
    id: 'Store data',
    defaultMessage: 'Store data',
  },
  store_description: {
    id: 'When activated, the data will be stored for later use when the form is submitted',
    defaultMessage:
      'When activated, the data will be stored for later use when the form is submitted',
  },
  data_wipe: {
    id: 'Data wipe',
    defaultMessage: 'Data wipe',
  },
  data_wipe_description: {
    id: 'Number of days after which, the data should be deleted. Enter -1 to store indefinitely.',
    defaultMessage:
      'Number of days after which, the data should be deleted. Enter -1 to store indefinitely.',
  },
  fieldset_mailing: {
    id: 'fieldset_mailing',
    defaultMessage: 'Mailing',
  },
  send_confirmation: {
    id: 'send_confirmation',
    defaultMessage: 'Send confirmation email',
  },
  confirmation_recipients: {
    id: 'confirmation_recipients',
    defaultMessage: 'Recipient',
  },
  confirmation_recipients_description: {
    id: 'confirmation_recipients_description',
    defaultMessage:
      'Send confirmation to the email entered in the following field',
  },
  fixed_attachment: {
    id: 'fixed_attachment',
    defaultMessage: 'Fixed attachment',
  },
  fieldset_confirmation: {
    id: 'fieldset_confirmation',
    defaultMessage: 'Confirmation-Page',
  },
  mail_template: {
    id: 'mail_template',
    defaultMessage: 'Mail template',
  },
});

/** The intl object of Volto's block schema arguments. */
export type SchemaFormIntl = NonNullable<BlockSchemaArgs['intl']>;

export interface SchemaFormBlockSchemaArgs {
  intl?: SchemaFormIntl;
}

export interface SchemaFormConditionsArgs {
  data?: FormBlockData;
  content?: { title?: string; [key: string]: any };
}

/**
 * Defaults of the schemaForm block configuration. They apply where the
 * registry has no configuration, such as on the server, which builds the
 * schema for the @blocks-schema endpoint. A registry value overrides them.
 */
export const schemaFormDefaults = SETTINGS_DEFAULTS;

/**
 * The settings schema of the schemaForm block, with every field.
 *
 * It takes only intl, so the @blocks-schema endpoint can build it outside the
 * editor. The fields that depend on the settings are shown, and their
 * requirements are set, by applySchemaFormConditions in the editor.
 *
 * @param {Object} args The arguments, with the intl object.
 * @returns {Object} The JSON schema of the block settings.
 */
export const schemaFormBlockSchema = ({
  intl,
}: SchemaFormBlockSchemaArgs = {}): JSONSchema =>
  buildSettingsSchema(
    // Without intl, as on a call that has no translations, the default texts
    // are used.
    mapValues(messages, (message: MessageDescriptor) =>
      intl
        ? (intl.formatMessage(message as any) as string)
        : String(message.defaultMessage),
    ),
    config.blocks?.blocksConfig?.schemaForm as
      | Partial<SchemaFormConfig>
      | undefined,
  ) as unknown as JSONSchema;

/**
 * Applies the settings of a form to its schema, in the editor.
 *
 * @param {Object} schema The schema from schemaFormBlockSchema.
 * @param {Object} args The settings of the block and the content it is in.
 * @returns {Object} The schema of the settings form.
 */
export const applySchemaFormConditions = (
  schema: JSONSchema,
  { data, content }: SchemaFormConditionsArgs,
): JSONSchema =>
  applySettingsConditions(
    schema as unknown as SettingsSchema,
    data,
    content,
  ) as unknown as JSONSchema;
