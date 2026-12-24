import config from '@plone/registry';
import { FIELD_FACTORIES } from '@plone/form-block';
import { SETTINGS_DEFAULTS } from '@plone/form-block/settings';
import type { SchemaFormOptions } from '../../config/blocks';
import { captchaComponents } from '../../components/Captcha';
import { fieldComponents } from '../../components/FormFields';

/** The options of a site, on top of the defaults. */
export const getOptions = (): SchemaFormOptions => {
  const block = (
    config.blocks?.blocksConfig as unknown as
      Record<string, Partial<SchemaFormOptions> | undefined> | undefined
  )?.schemaForm;
  return {
    ...SETTINGS_DEFAULTS,
    fieldFactories: [...FIELD_FACTORIES],
    ...block,
    fieldComponents: { ...fieldComponents, ...block?.fieldComponents },
    captchaComponents: { ...captchaComponents, ...block?.captchaComponents },
  };
};
