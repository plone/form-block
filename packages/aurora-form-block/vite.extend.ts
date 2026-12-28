import type { UserConfig } from 'vite';

/**
 * Pre-bundles the core, and what the form loads on demand, in development, so
 * that opening a form the first time doesn't make Vite reload the page.
 */
export default function extendViteConfig(config: UserConfig): UserConfig {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: [
        ...(config.optimizeDeps?.include ?? []),
        '@plone/aurora-form-block > @plone/form-block',
        '@plone/aurora-form-block > @plone/form-block/editor',
        '@plone/aurora-form-block > @plone/form-block/settings',
        '@plone/aurora-form-block > @internationalized/date',
        // Loaded by the forms that hCaptcha protects.
        '@plone/aurora-form-block > @hcaptcha/react-hcaptcha',
        '@plone/registry',
      ],
    },
  };
}
