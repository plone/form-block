import { HCaptcha } from './HCaptcha';
import { Honeypot } from './Honeypot';
import { NoRobots } from './NoRobots';
import { ReCaptcha } from './ReCaptcha';
import type { CaptchaComponent } from './types';

/**
 * The component of each captcha provider, by the name of the provider in the
 * backend. A project adds one in
 * `config.blocks.blocksConfig.schemaForm.captchaComponents`.
 */
export const captchaComponents: Record<string, CaptchaComponent> = {
  honeypot: Honeypot,
  'norobots-captcha': NoRobots,
  hcaptcha: HCaptcha,
  hcaptcha_invisible: HCaptcha,
  recaptcha: ReCaptcha,
};

export type { CaptchaComponent, CaptchaComponentProps } from './types';
