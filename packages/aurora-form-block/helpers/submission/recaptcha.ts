/** The part of the reCAPTCHA v3 library that the form uses. */
interface GReCaptcha {
  ready: (callback: () => void) => void;
  execute: (key: string, options: { action: string }) => Promise<string>;
}

declare global {
  interface Window {
    grecaptcha?: GReCaptcha;
  }
}

/** The URL of the reCAPTCHA v3 script. */
export const recaptchaURL = (
  key: string,
  { useRecaptchaNet = true, language = '' } = {},
): string => {
  // `recaptcha.net` is Google's own alternative for the networks that block
  // `www.google.com`.
  const host = useRecaptchaNet ? 'www.recaptcha.net' : 'www.google.com';
  const params = new URLSearchParams({ render: key });
  if (language) params.set('hl', language);
  return `https://${host}/recaptcha/api.js?${params}`;
};

const loading = new Map<string, Promise<void>>();

/** Loads a script once, however many forms ask for it. */
export const loadScript = (url: string): Promise<void> => {
  const current = loading.get(url);
  if (current) return current;
  const promise = new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      // The next form, or the next try, loads it again.
      loading.delete(url);
      script.remove();
      reject(new Error(`Could not load ${url}`));
    };
    document.head.appendChild(script);
  });
  loading.set(url, promise);
  return promise;
};

/** A new token. One is good for two minutes, so ask for it on submit. */
export const getRecaptchaToken = async (
  url: string,
  key: string,
): Promise<string> => {
  await loadScript(url);
  const library = window.grecaptcha;
  if (!library) throw new Error('reCAPTCHA is not available');
  await new Promise<void>((resolve) => library.ready(resolve));
  return library.execute(key, { action: 'submit' });
};
