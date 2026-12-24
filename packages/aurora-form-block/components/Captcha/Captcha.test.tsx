import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import { captchaComponents } from '.';

const { HCaptcha, ReCaptcha } = {
  HCaptcha: captchaComponents.hcaptcha_invisible,
  ReCaptcha: captchaComponents.recaptcha,
};

// hCaptcha loads its script from its own site.
interface WidgetProps {
  sitekey: string;
  size: string;
  onLoad: () => void;
  onVerify: (token: string) => void;
  onExpire: () => void;
}
const hcaptcha = vi.hoisted(() => ({
  props: {} as WidgetProps,
  execute: undefined as unknown as ReturnType<typeof vi.fn>,
}));
vi.mock('@hcaptcha/react-hcaptcha', async () => {
  const { forwardRef, useImperativeHandle } = await import('react');
  hcaptcha.execute = vi.fn();
  return {
    default: forwardRef<unknown, WidgetProps>(function Widget(props, ref) {
      hcaptcha.props = props;
      useImperativeHandle(ref, () => ({ execute: hcaptcha.execute }));
      return <div data-testid="hcaptcha" />;
    }),
  };
});

describe('hCaptcha', () => {
  it('gives its token to the form, and takes an expired one back', async () => {
    const onChange = vi.fn();
    render(
      <captchaComponents.hcaptcha
        captchaProps={{ public_key: 'key' }}
        value={undefined}
        onChange={onChange}
        errorMessage="Fill in this field."
      />,
    );
    await screen.findByTestId('hcaptcha');
    expect(hcaptcha.props).toMatchObject({ sitekey: 'key', size: 'normal' });
    act(() => hcaptcha.props.onLoad());
    expect(hcaptcha.execute).not.toHaveBeenCalled();
    act(() => hcaptcha.props.onVerify('token'));
    expect(onChange).toHaveBeenLastCalledWith('captchaWidget', 'token');
    act(() => hcaptcha.props.onExpire());
    expect(onChange).toHaveBeenLastCalledWith('captchaWidget', undefined);
    expect(screen.getByRole('alert')).toHaveTextContent('Fill in this field.');
  });

  it('runs by itself when it is invisible, with a notice', async () => {
    render(
      <HCaptcha
        captchaProps={{ public_key: 'key', size: 'invisible' }}
        value={undefined}
        onChange={vi.fn()}
      />,
    );
    await screen.findByTestId('hcaptcha');
    act(() => hcaptcha.props.onLoad());
    expect(hcaptcha.execute).toHaveBeenCalled();
    expect(screen.getByRole('link', { name: 'Privacy policy' })).toBeVisible();
  });
});

describe('reCAPTCHA', () => {
  beforeEach(() => {
    document.head.innerHTML = '';
  });
  afterEach(() => {
    delete window.grecaptcha;
  });

  it('asks for a new token each time', async () => {
    const onChange = vi.fn();
    render(
      <ReCaptcha
        captchaProps={{ public_key: 'site-key' }}
        value={undefined}
        onChange={onChange}
      />,
    );
    const script = document.head.querySelector('script')!;
    expect(script.src).toContain('recaptcha.net/recaptcha/api.js');
    window.grecaptcha = {
      ready: (callback) => callback(),
      execute: vi
        .fn()
        .mockResolvedValueOnce('first')
        .mockResolvedValueOnce('second'),
    };
    script.dispatchEvent(new Event('load'));
    const [field, getToken] = onChange.mock.calls[0];
    expect(field).toBe('captchaWidget');
    await expect(getToken()).resolves.toBe('first');
    await expect(getToken()).resolves.toBe('second');
    expect(window.grecaptcha.execute).toHaveBeenCalledWith('site-key', {
      action: 'submit',
    });
    expect(document.head.querySelectorAll('script')).toHaveLength(1);
  });

  it('fails when the script does not load, and tries it again', async () => {
    const onChange = vi.fn();
    render(
      <ReCaptcha
        captchaProps={{ public_key: 'blocked' }}
        value={undefined}
        onChange={onChange}
      />,
    );
    document.head.querySelector('script')!.dispatchEvent(new Event('error'));
    await waitFor(() =>
      expect(document.head.querySelector('script')).toBeNull(),
    );
    const token = onChange.mock.calls[0][1]();
    document.head.querySelector('script')!.dispatchEvent(new Event('error'));
    await expect(token).rejects.toThrow('Could not load');
  });
});
