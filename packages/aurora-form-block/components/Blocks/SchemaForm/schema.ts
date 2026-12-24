import { wrapVariable, type FormBlockData } from '@plone/form-block';
import {
  applySettingsConditions,
  buildSettingsSchema,
  SETTINGS_MESSAGES,
  type SettingsMessages,
} from '@plone/form-block/settings';
import type { JSONSchema } from '@plone/types';
import { translate } from '../../../helpers/shared/i18n';
import { getOptions } from '../../../helpers/shared/options';

/** Aurora finds the terms of a vocabulary by its URL. */
const vocabulary = (name: string) => `/@vocabularies/${name}`;

const settingsMessages = () =>
  Object.fromEntries(
    SETTINGS_MESSAGES.map((name) => [
      name,
      translate(`formBlock.settings.${name}`),
    ]),
  ) as SettingsMessages;

/** The settings of the form block, in the sidebar. */
export function SchemaFormBlockSchema({
  formData,
}: { formData?: FormBlockData } = {}): JSONSchema {
  const options = getOptions();
  const full = buildSettingsSchema(settingsMessages(), {
    defaultSender: options.defaultSender,
    defaultSenderName: options.defaultSenderName,
    captchaProvidersVocabulary: vocabulary(options.captchaProvidersVocabulary),
    mailTemplatesVocabulary: vocabulary(options.mailTemplatesVocabulary),
  });
  // The editor gives the data of the block. Without it, as in
  // `@blocks-schema`, the schema describes every setting.
  const schema = formData ? applySettingsConditions(full, formData) : full;
  const recipients = schema.properties.confirmation_recipients;
  const [main, ...others] = schema.fieldsets;
  return {
    ...schema,
    fieldsets: [{ ...main, fields: [...main.fields, 'blockWidth'] }, ...others],
    properties: {
      ...schema.properties,
      confirmation_recipients: {
        ...recipients,
        // The backend reads the address from the field: `${email}`.
        choices: (
          recipients.choices as Array<[string, string]> | undefined
        )?.map(([id, title]) => [wrapVariable(id), title]),
      },
      blockWidth: {
        title: translate('formBlock.settings.width'),
        widget: 'width',
      },
    },
  } as unknown as JSONSchema;
}
