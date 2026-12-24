import { emptySchema, getEmailFields } from '../schema/schema';
import type { FormBlockData } from '../schema/types';

/** The texts of the settings, in the language of the editor. */
export const SETTINGS_MESSAGES = [
  'admin_info',
  'admin_info_description',
  'bcc',
  'bcc_description',
  'cancel',
  'cancel_label',
  'captcha',
  'confirmation_recipients',
  'confirmation_recipients_description',
  'data_wipe',
  'data_wipe_description',
  'description',
  'fieldset_confirmation',
  'fieldset_mailing',
  'fieldset_store',
  'fixed_attachment',
  'form',
  'forward_user_to',
  'forward_user_to_description',
  'http_headers',
  'http_headers_description',
  'mail_footer',
  'mail_footer_description',
  'mail_header',
  'mail_header_description',
  'mail_template',
  'recipients',
  'recipients_description',
  'send',
  'send_confirmation',
  'send_description',
  'sender',
  'sender_description',
  'sender_name',
  'sender_name_description',
  'show_cancel',
  'store',
  'store_description',
  'subject',
  'subject_description',
  'submit',
  'submit_label',
  'success',
  'success_default',
  'thankyou',
  'thankyou_description',
  'title',
] as const;

export type SettingsMessages = Record<
  (typeof SETTINGS_MESSAGES)[number],
  string
>;

/** The parts of the settings that the configuration of a site can change. */
export interface SettingsConfig {
  captchaProvidersVocabulary: string;
  mailTemplatesVocabulary: string;
  defaultSender: string;
  defaultSenderName: string;
}

export const SETTINGS_DEFAULTS: SettingsConfig = {
  captchaProvidersVocabulary: 'plone.formblock.captcha.providers',
  mailTemplatesVocabulary: 'plone.formblock.mail.templates',
  defaultSender: 'noreply@plone.org',
  defaultSenderName: 'Plone',
};

export interface SettingsField {
  title?: string;
  description?: string;
  [key: string]: unknown;
}

/** The schema of the settings of the block. */
export interface SettingsSchema {
  title: string;
  fieldsets: Array<{ id: string; title: string; fields: string[] }>;
  properties: Record<string, SettingsField>;
  required: string[];
}

/**
 * The schema of the settings of the block, with every field.
 *
 * `applySettingsConditions` then hides the fields of the settings that are off.
 */
export const buildSettingsSchema = (
  messages: SettingsMessages,
  overrides: Partial<SettingsConfig> = {},
): SettingsSchema => {
  const config = { ...SETTINGS_DEFAULTS, ...overrides };
  return {
    title: messages.form,
    fieldsets: [
      {
        id: 'default',
        title: 'Default',
        fields: [
          'title',
          'description',
          'submit_label',
          'show_cancel',
          'cancel_label',
          'captcha',
        ],
      },
      {
        id: 'confirmation',
        title: messages.fieldset_confirmation,
        fields: ['forward_user_to', 'success', 'thankyou'],
      },
      {
        id: 'mailing',
        title: messages.fieldset_mailing,
        fields: [
          'send_confirmation',
          'confirmation_recipients',
          'fixed_attachment',
          'mail_template',
          'send',
          'recipients',
          'bcc',
          'admin_info',
          'httpHeaders',
          'sender',
          'sender_name',
          'subject',
          'mail_header',
          'mail_footer',
        ],
      },
      {
        id: 'savedata',
        title: messages.fieldset_store,
        fields: ['store', 'data_wipe'],
      },
    ],
    properties: {
      schema: {
        title: 'Schema',
        default: emptySchema(),
      },
      title: {
        title: messages.title,
      },
      description: {
        title: messages.description,
        widget: 'textarea',
      },
      submit_label: {
        title: messages.submit_label,
        default: messages.submit,
      },
      show_cancel: {
        type: 'boolean',
        title: messages.show_cancel,
        default: false,
      },
      cancel_label: {
        title: messages.cancel_label,
        default: messages.cancel,
      },
      forward_user_to: {
        title: messages.forward_user_to,
        description: messages.forward_user_to_description,
        widget: 'object_browser',
        mode: 'link',
        allowExternals: true,
      },
      success: {
        type: 'string',
        title: messages.success,
        default: messages.success_default,
      },
      thankyou: {
        type: 'string',
        title: messages.thankyou,
        description: messages.thankyou_description,
        widget: 'textarea',
        default: '${formfields}', // eslint-disable-line no-template-curly-in-string
      },
      captcha: {
        title: messages.captcha,
        type: 'string',
        factory: 'Choice',
        vocabulary: {
          '@id': config.captchaProvidersVocabulary,
        },
      },
      send: {
        type: 'boolean',
        title: messages.send,
        description: messages.send_description,
      },
      recipients: {
        title: messages.recipients,
        description: messages.recipients_description,
      },
      bcc: {
        title: messages.bcc,
        description: messages.bcc_description,
      },
      admin_info: {
        title: messages.admin_info,
        description: messages.admin_info_description,
        widget: 'textarea',
      },
      httpHeaders: {
        title: messages.http_headers,
        description: messages.http_headers_description,
        widget: 'textarea',
      },
      sender: {
        title: messages.sender,
        description: messages.sender_description,
        default: config.defaultSender,
      },
      sender_name: {
        title: messages.sender_name,
        description: messages.sender_name_description,
        default: config.defaultSenderName,
      },
      subject: {
        title: messages.subject,
        description: messages.subject_description,
      },
      mail_header: {
        title: messages.mail_header,
        widget: 'richtext',
        type: 'string',
        description: messages.mail_header_description,
      },
      mail_footer: {
        title: messages.mail_footer,
        widget: 'richtext',
        type: 'string',
        description: messages.mail_footer_description,
      },
      store: {
        type: 'boolean',
        title: messages.store,
        description: messages.store_description,
      },
      data_wipe: {
        type: 'integer',
        title: messages.data_wipe,
        description: messages.data_wipe_description,
        default: -1,
      },
      send_confirmation: {
        type: 'boolean',
        title: messages.send_confirmation,
      },
      confirmation_recipients: {
        title: messages.confirmation_recipients,
        description: messages.confirmation_recipients_description,
      },
      fixed_attachment: {
        title: messages.fixed_attachment,
        type: 'object',
        widget: 'file',
      },
      mail_template: {
        title: messages.mail_template,
        type: 'string',
        factory: 'Choice',
        vocabulary: {
          '@id': config.mailTemplatesVocabulary,
        },
      },
    },
    required: [],
  };
};

/** The settings that show only when another setting is on. */
const hiddenSettings = (data: FormBlockData): string[] => [
  ...(data.show_cancel ? [] : ['cancel_label']),
  ...(data.send_confirmation
    ? []
    : ['confirmation_recipients', 'fixed_attachment', 'mail_template']),
  ...(data.send ? [] : ['recipients', 'bcc', 'admin_info', 'httpHeaders']),
  ...(data.send || data.send_confirmation
    ? []
    : ['sender', 'sender_name', 'subject', 'mail_header', 'mail_footer']),
  ...(data.store ? [] : ['data_wipe']),
];

/**
 * Apply the settings of a form to the schema of the settings.
 *
 * It hides the fields of the settings that are off, sets what is required,
 * lists the email fields of the form as recipients of the confirmation, and
 * takes the title of the content as the default subject.
 */
export const applySettingsConditions = <T extends SettingsSchema>(
  schema: T,
  data: FormBlockData = {},
  content: { title?: string } = {},
): T => {
  const hidden = hiddenSettings(data);
  return {
    ...schema,
    fieldsets: schema.fieldsets.map((fieldset) => ({
      ...fieldset,
      fields: fieldset.fields.filter((field) => !hidden.includes(field)),
    })),
    properties: {
      ...schema.properties,
      subject: { ...schema.properties.subject, default: content.title },
      confirmation_recipients: {
        ...schema.properties.confirmation_recipients,
        choices: getEmailFields(data.schema),
      },
    },
    required: [
      // A form that does nothing with its answers makes no sense.
      ...(data.store || data.send ? [] : ['store', 'send']),
      ...(data.send_confirmation ? ['confirmation_recipients'] : []),
    ],
  };
};
