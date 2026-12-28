import { lazy, Suspense, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type HCaptchaWidget from '@hcaptcha/react-hcaptcha';
import { CAPTCHA_FIELD } from '@plone/form-block';
import { Link } from '@plone/quanta';
import type { CaptchaComponentProps } from './types';

const Widget = lazy(() => import('@hcaptcha/react-hcaptcha'));

/** hCaptcha, visible or, with `size: "invisible"`, with a notice only. */
export const HCaptcha = ({
  captchaProps,
  onChange,
  errorMessage,
}: CaptchaComponentProps) => {
  const { t, i18n } = useTranslation();
  const ref = useRef<HCaptchaWidget>(null);
  const isInvisible = captchaProps.size === 'invisible';
  if (!captchaProps.public_key) return null;
  return (
    <div className="block-schemaForm__captcha">
      <Suspense fallback={null}>
        <Widget
          ref={ref}
          sitekey={captchaProps.public_key}
          languageOverride={i18n.language}
          size={isInvisible ? 'invisible' : 'normal'}
          onLoad={() => {
            if (isInvisible) ref.current?.execute();
          }}
          onVerify={(token: string) => onChange(CAPTCHA_FIELD, token)}
          onExpire={() => onChange(CAPTCHA_FIELD, undefined)}
        />
      </Suspense>
      {isInvisible && (
        <p className="block-schemaForm__notice">
          {t('formBlock.captcha.hcaptcha')}{' '}
          <Link href="https://www.hcaptcha.com/privacy">
            {t('formBlock.captcha.privacy')}
          </Link>
          {' · '}
          <Link href="https://www.hcaptcha.com/terms">
            {t('formBlock.captcha.terms')}
          </Link>
        </p>
      )}
      {errorMessage && (
        <p role="alert" className="block-schemaForm__error">
          {errorMessage}
        </p>
      )}
    </div>
  );
};
