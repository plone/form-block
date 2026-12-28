import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { CAPTCHA_FIELD } from '@plone/form-block';
import {
  getRecaptchaToken,
  loadScript,
  recaptchaURL,
} from '../../helpers/submission/recaptcha';
import type { CaptchaComponentProps } from './types';

/** Google reCAPTCHA v3, which shows nothing in the form. */
export const ReCaptcha = ({
  captchaProps,
  onChange,
  errorMessage,
}: CaptchaComponentProps) => {
  const { i18n } = useTranslation();
  const key = captchaProps.public_key;
  const url = key
    ? recaptchaURL(key, {
        useRecaptchaNet: captchaProps.use_recaptcha_net !== false,
        language: i18n.language,
      })
    : '';

  useEffect(() => {
    if (!key) return;
    // Loaded with the form, so that it is ready when the visitor submits it.
    // A failure shows then, too.
    loadScript(url).catch(() => {});
    onChange(CAPTCHA_FIELD, () => getRecaptchaToken(url, key));
  }, [key, url, onChange]);

  return errorMessage ? (
    <p role="alert" className="block-schemaForm__error">
      {errorMessage}
    </p>
  ) : null;
};
