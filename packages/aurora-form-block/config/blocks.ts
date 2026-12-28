import type { ConfigType } from '@plone/registry';
import SchemaFormBlock from '../components/Blocks/SchemaForm';
import type { FormFieldComponent } from '../components/FormFields';
import type { CaptchaComponent } from '../components/Captcha';

/** The options of the form block that a project can change. */
export interface SchemaFormOptions {
  /** The field types that the form builder offers, in this order. */
  fieldFactories: string[];
  /** The component of each field type. */
  fieldComponents: Record<string, FormFieldComponent>;
  /** The component of each captcha provider. */
  captchaComponents: Record<string, CaptchaComponent>;
  captchaProvidersVocabulary: string;
  mailTemplatesVocabulary: string;
  defaultSender: string;
  defaultSenderName: string;
}

export default function install(config: ConfigType) {
  // The types of the block registry know the core blocks only.
  const blocksConfig = config.blocks.blocksConfig as unknown as Record<
    string,
    unknown
  >;
  blocksConfig.schemaForm = SchemaFormBlock;
  return config;
}
