import { describe, expect, it } from 'vitest';
import { recaptchaURL } from './recaptcha';

describe('recaptchaURL', () => {
  it('loads from recaptcha.net, unless the site says otherwise', () => {
    expect(recaptchaURL('key', { language: 'de' })).toBe(
      'https://www.recaptcha.net/recaptcha/api.js?render=key&hl=de',
    );
    expect(recaptchaURL('key', { useRecaptchaNet: false })).toBe(
      'https://www.google.com/recaptcha/api.js?render=key',
    );
  });
});
