import '@testing-library/jest-dom/vitest';
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import cmsui from '@plone/cmsui/locales/en/common.json';
import addon from './locales/en/common.json';

// The English messages of the CMS UI, for its dialogs and widgets, and of the
// add-on, in one namespace, as the app has them.
i18n.use(initReactI18next).init({
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: 'common',
  resources: { en: { common: { ...cmsui, ...addon } } },
  interpolation: { escapeValue: false },
});

// jsdom has no media queries. Quanta's dialogs ask whether the screen is small.
window.matchMedia ??= (query: string) =>
  ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }) as MediaQueryList;
