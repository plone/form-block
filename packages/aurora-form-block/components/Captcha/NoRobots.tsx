import { TextField } from '@plone/quanta';
import { CAPTCHA_FIELD } from '@plone/form-block';
import { asText, emptyToUndefined } from '../../helpers/shared/fields';
import type { CaptchaComponentProps } from './types';

/** A question that a person answers. */
export const NoRobots = ({
  captchaProps,
  value,
  onChange,
  errorMessage,
}: CaptchaComponentProps) => (
  <TextField
    name={CAPTCHA_FIELD}
    label={asText(captchaProps.title)}
    isRequired
    validationBehavior="aria"
    isInvalid={!!errorMessage}
    errorMessage={errorMessage}
    autoComplete="off"
    value={asText(value)}
    onChange={(answer) => onChange(CAPTCHA_FIELD, emptyToUndefined(answer))}
  />
);
