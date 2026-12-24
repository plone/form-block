import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FormSchema } from '@plone/form-block';
import {
  buildSubmission,
  checkForm,
  RefusedSubmission,
  submitForm,
} from './submit';

const schema: FormSchema = {
  fieldsets: [{ id: 'default', title: 'Default', fields: ['name', 'agree'] }],
  properties: {
    name: { title: 'Name', factory: 'label_text_field', type: 'string' },
    agree: { title: 'Agree', factory: 'label_boolean_field', type: 'boolean' },
  },
  required: ['name'],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('submissions', () => {
  it('asks for the answer of a captcha that visitors answer', () => {
    const data = {
      captcha: 'norobots-captcha',
      captcha_props: { provider: 'norobots-captcha' },
    };
    expect(checkForm(data, schema, { name: 'Ada' })).toEqual({
      captchaWidget: { code: 'required' },
    });
    expect(
      checkForm(data, schema, { name: 'Ada', captchaWidget: '14' }),
    ).toEqual({});
    expect(
      checkForm({ ...data, captcha: 'honeypot' }, schema, { name: 'Ada' }),
    ).toEqual({});
  });

  it('leaves the captcha out of a form that has none', async () => {
    await expect(
      buildSubmission({}, schema, { name: 'Ada', agree: true }, 'a'),
    ).resolves.toEqual({ block_id: 'a', data: { name: 'Ada', agree: true } });
  });

  it('asks reCAPTCHA for a token on submit', async () => {
    const submission = await buildSubmission(
      { captcha: 'recaptcha', captcha_props: { public_key: 'key' } },
      schema,
      { name: 'Ada', captchaWidget: async () => 'token' },
      'a',
    );
    expect(submission.captcha).toEqual({
      provider: 'recaptcha',
      props: { public_key: 'key' },
      token: 'token',
    });
  });

  it('sends what a bot typed in the honeypot', async () => {
    const data = {
      captcha: 'honeypot',
      captcha_props: { provider: 'protected_1' },
    };
    const send = async (values: Record<string, unknown>) =>
      (await buildSubmission(data, schema, values, 'a')).data;
    await expect(send({ name: 'Bot', protected_1: 'spam' })).resolves.toEqual({
      name: 'Bot',
      protected_1: 'spam',
    });
    await expect(
      send({ name: 'Ada', protected_1: '' }),
    ).resolves.not.toHaveProperty('protected_1');
  });

  it('says what the backend refused', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        Response.json(
          {
            message: JSON.stringify([
              { field: 'name', message: 'Too short' },
              { message: 'Check the form' },
            ]),
          },
          { status: 400 },
        ),
      ),
    );
    const error = await submitForm(
      { blockId: 'a', path: '/contact' },
      { block_id: 'a', data: {} },
    ).catch((reason) => reason);
    expect(error).toBeInstanceOf(RefusedSubmission);
    expect(error.details).toEqual({
      message: 'Check the form',
      fields: { name: 'Too short' },
    });
  });

  it('submits a form of the site root', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({}));
    vi.stubGlobal('fetch', fetchMock);
    await submitForm({ blockId: 'a', path: '/' }, { block_id: 'a', data: {} });
    expect(fetchMock.mock.calls[0][0]).toBe('/@form-block-submit/');
  });
});
