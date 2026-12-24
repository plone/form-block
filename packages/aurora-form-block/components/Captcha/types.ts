import type { ComponentType } from 'react';
import type { CaptchaProps } from '@plone/form-block';

/** What the component of a captcha provider gets. */
export interface CaptchaComponentProps {
  /** What the backend tells the captcha, such as its public key. */
  captchaProps: CaptchaProps;
  value: unknown;
  /**
   * Sets the value of a field: the captcha (`captchaWidget`), or the trap of
   * the honeypot. A function is called when the visitor submits the form, for
   * a token that is good for a short time.
   */
  onChange: (id: string, value: unknown) => void;
  errorMessage?: string;
}

export type CaptchaComponent = ComponentType<CaptchaComponentProps>;
