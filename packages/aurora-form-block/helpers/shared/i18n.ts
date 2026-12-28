import i18next from 'i18next';
import en from '../../locales/en/common.json';

const lookup = (key: string): unknown =>
  key
    .split('.')
    .reduce<unknown>(
      (value, part) => (value as Record<string, unknown> | undefined)?.[part],
      en,
    );

/**
 * A text for the code that runs outside React, such as the settings of the
 * block: in the language of the editor, or in English where there is none, as
 * in `@blocks-schema`, on the server.
 */
export const translate = (
  key: string,
  options?: Record<string, unknown>,
): string => {
  const fallback = lookup(key);
  const defaultValue = typeof fallback === 'string' ? fallback : key;
  return i18next.isInitialized
    ? i18next.t(key, { ...options, defaultValue })
    : defaultValue;
};
