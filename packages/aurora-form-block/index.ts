import type { ConfigType } from '@plone/registry';
import installBlocks from './config/blocks';
import installRoutes from './config/routes';

export type { SchemaFormOptions } from './config/blocks';
export type {
  FormFieldComponent,
  FormFieldProps,
} from './components/FormFields';
export type {
  CaptchaComponent,
  CaptchaComponentProps,
} from './components/Captcha';

/**
 * The form block (`schemaForm`) for Plone Aurora. Editors build a form on the
 * page, and visitors fill it in. Its data is the same as in
 * `@plone/volto-form-block`, so the forms of a Volto site work as they are.
 */
export default function install(config: ConfigType) {
  installBlocks(config);
  installRoutes(config);

  return config;
}
