import {
  CAPTCHA_FIELD,
  getHoneypot,
  parseSubmissionError,
  prepareSubmission,
  validateForm,
  type FormBlockData,
  type FormSchema,
  type FormValues,
  type SubmissionError,
  type ValidationError,
} from '@plone/form-block';
import type { Submission } from '../../client';
import type { FormLocation } from './locateForms';

/** The route that submits a form. */
export const SUBMIT_ROUTE = '/@form-block-submit';

/** The captchas that a visitor answers in the form, before submitting it. */
const ANSWERED_CAPTCHAS = [
  'norobots-captcha',
  'hcaptcha',
  'hcaptcha_invisible',
];

/** What is wrong with a form, its captcha included, by field. */
export const checkForm = (
  data: FormBlockData,
  schema: FormSchema,
  values: FormValues,
): Record<string, ValidationError> => {
  const errors = validateForm(schema, values);
  if (
    ANSWERED_CAPTCHAS.includes(data.captcha ?? '') &&
    data.captcha_props &&
    !values[CAPTCHA_FIELD]
  ) {
    errors[CAPTCHA_FIELD] = { code: 'required' };
  }
  return errors;
};

/** The body of a submission. It asks the captcha for its token. */
export const buildSubmission = async (
  data: FormBlockData,
  schema: FormSchema,
  values: FormValues,
  blockId: string,
): Promise<Submission> => {
  const answers = prepareSubmission(schema, values, {
    honeypot: getHoneypot(data),
  });
  if (!data.captcha) return { block_id: blockId, data: answers };
  const answer = values[CAPTCHA_FIELD];
  const token = typeof answer === 'function' ? await answer() : answer;
  delete answers[CAPTCHA_FIELD];
  return {
    block_id: blockId,
    // The question of `norobots-captcha` reads its answer from the data.
    data: token ? { ...answers, [CAPTCHA_FIELD]: token } : answers,
    captcha: {
      provider: data.captcha,
      props: data.captcha_props ?? {},
      ...(token ? { token: String(token) } : {}),
    },
  };
};

/** A submission that the backend refused. */
export class RefusedSubmission extends Error {
  readonly details: SubmissionError;

  constructor(details: SubmissionError) {
    super(details.message);
    this.details = details;
  }
}

/** Submits a form. It throws a `RefusedSubmission` when the backend refuses. */
export const submitForm = async (
  { path }: FormLocation,
  submission: Submission,
): Promise<void> => {
  const response = await fetch(`${SUBMIT_ROUTE}${path === '/' ? '/' : path}`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(submission),
  });
  if (response.ok) return;
  const body = await response.json().catch(() => null);
  throw new RefusedSubmission(parseSubmissionError(body));
};
