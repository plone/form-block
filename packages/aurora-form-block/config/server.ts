/**
 * The server-only configuration of the form block.
 */
import type { ConfigType } from '@plone/registry';
import { clientEndpoints } from '../client';
import { locateForms } from '../helpers/submission/locateForms';

export default function install(config: ConfigType) {
  // The endpoints of `plone.formblock`, on the Plone client of each request,
  // for the routes in `config/routes.ts`.
  config.registerUtility({
    name: '@plone/aurora-form-block',
    type: 'clientEndpoints',
    method: () => clientEndpoints,
  });
  config.registerUtility({
    name: '@plone/aurora-form-block',
    type: 'rootContentSubRequest',
    method: locateForms,
  });

  return config;
}
