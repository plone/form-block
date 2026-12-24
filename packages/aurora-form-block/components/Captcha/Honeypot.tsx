import type { CaptchaComponentProps } from './types';

/**
 * A field that visitors don't see. A bot fills it in, and the backend refuses
 * its answers.
 */
export const Honeypot = ({ captchaProps, onChange }: CaptchaComponentProps) => {
  const name = captchaProps.provider ?? 'honeypot';
  return (
    <div className="block-schemaForm__honeypot" aria-hidden="true">
      <input
        type="text"
        name={name}
        aria-label={name}
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
        onChange={(event) => onChange(name, event.target.value)}
      />
    </div>
  );
};
