import type { ConfigType } from '@plone/registry';

/**
 * The resource routes the form calls from the browser. They use the Plone
 * client of the request, so the browser never calls the REST API itself.
 * Resources take a single `@`: Aurora doesn't load the content for them.
 */
export default function install(config: ConfigType) {
  const routes = {
    '@form-block-submit': 'submit',
    '@form-block-data': 'data',
    '@form-block-export': 'export',
  };
  Object.entries(routes).forEach(([path, file]) => {
    config.registerRoute({
      type: 'prefix',
      path,
      children: [
        {
          type: 'route',
          path: '*',
          file: `@plone/aurora-form-block/routes/${file}.ts`,
        },
      ],
    });
  });

  return config;
}
