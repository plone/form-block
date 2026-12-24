import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router';
import { Form } from 'react-aria-components';
import { Button } from '@plone/quanta';
import {
  CAPTCHA_FIELD,
  clearStoredFormState,
  getDefaultValues,
  getDraft,
  getFactory,
  getInitialValues,
  normalizeSchema,
  saveDraft,
  withoutCaptcha,
  type FormBlockData,
  type FormValues,
} from '@plone/form-block';
import type { FormLocation } from '../../helpers/submission/locateForms';
import { errorMessage } from '../../helpers/submission/messages';
import { getOptions } from '../../helpers/shared/options';
import {
  buildSubmission,
  checkForm,
  RefusedSubmission,
  submitForm,
} from '../../helpers/submission/submit';
import { FormHeading } from '../FormHeading/FormHeading';
import { ThankYou } from '../ThankYou/ThankYou';

interface PublishedFormProps {
  data: FormBlockData;
  /** Where the form is. Without it, as in a preview, it can't be submitted. */
  location?: FormLocation;
}

/** A form that a visitor fills in and submits. */
export function PublishedForm({ data, location }: PublishedFormProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const formRef = useRef<HTMLDivElement>(null);
  const errorId = useId();
  const { fieldComponents, captchaComponents } = getOptions();

  const schema = useMemo(
    () => withoutCaptcha(normalizeSchema(data.schema)),
    [data.schema],
  );
  const query = searchParams.toString();
  const initialValues = useCallback(
    (draft: FormValues = {}): FormValues => ({
      ...getDefaultValues(schema),
      ...getInitialValues(schema, {
        draft,
        query: Object.fromEntries(new URLSearchParams(query)),
      }),
    }),
    [schema, query],
  );

  const [values, setValues] = useState<FormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState('');
  const [isSubmitting, setSubmitting] = useState(false);
  const [submission, setSubmission] = useState<FormValues | null>(null);
  // The captcha of a refused form is used up: a new one takes its place.
  const [attempt, setAttempt] = useState(0);
  const blockId = location?.blockId;

  // The draft is in the browser only, so it comes after the first render,
  // which has to be the same as on the server.
  useEffect(() => {
    if (!blockId) return;
    const draft = getDraft(blockId);
    if (Object.keys(draft).length) {
      setValues((current) => ({
        ...initialValues(draft),
        [CAPTCHA_FIELD]: current[CAPTCHA_FIELD],
      }));
    }
  }, [blockId, initialValues]);

  const setValue = useCallback(
    (id: string, value: unknown) => {
      setValues((current) => {
        const next = { ...current, [id]: value };
        if (blockId && id in schema.properties) saveDraft(blockId, next);
        return next;
      });
      setErrors(({ [id]: _solved, ...others }) => others);
    },
    [blockId, schema],
  );

  const showErrors = (next: Record<string, string>, message: string) => {
    setErrors(next);
    setFailure(message);
    // After React shows what is wrong, go to the first field to correct.
    requestAnimationFrame(() => {
      const target =
        formRef.current?.querySelector<HTMLElement>(
          '[aria-invalid="true"], [data-invalid] input, [data-invalid] button',
        ) ?? document.getElementById(errorId);
      target?.focus();
    });
  };

  const reset = () => {
    if (blockId) clearStoredFormState(blockId);
    setValues(initialValues());
    setErrors({});
    setFailure('');
    setAttempt((count) => count + 1);
  };

  const submit = async () => {
    if (isSubmitting || !location) return;
    const wrong = checkForm(data, schema, values);
    if (Object.keys(wrong).length) {
      showErrors(
        Object.fromEntries(
          Object.entries(wrong).map(([id, error]) => [
            id,
            errorMessage(error, t),
          ]),
        ),
        t('formBlock.errors.summary'),
      );
      return;
    }

    setSubmitting(true);
    setFailure('');
    try {
      const body = await buildSubmission(
        data,
        schema,
        values,
        location.blockId,
      );
      await submitForm(location, body);
      clearStoredFormState(location.blockId);
      const target = data.forward_user_to?.[0]?.['@id'];
      if (target?.startsWith('/')) navigate(target);
      else if (target) window.location.assign(target);
      else setSubmission(body.data);
    } catch (error) {
      const details =
        error instanceof RefusedSubmission ? error.details : undefined;
      setValues(({ [CAPTCHA_FIELD]: _used, ...others }) => others);
      setAttempt((count) => count + 1);
      showErrors(
        details?.fields ?? {},
        details?.message || t('formBlock.errors.send'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submission) {
    return (
      <>
        <FormHeading data={data} />
        <ThankYou data={data} schema={schema} submission={submission} />
      </>
    );
  }

  const Captcha = data.captcha ? captchaComponents[data.captcha] : undefined;
  const hasTitles = schema.fieldsets.length > 1;

  return (
    <div ref={formRef}>
      <FormHeading data={data} />
      <Form
        className="block-schemaForm__form"
        aria-label={data.title || t('formBlock.settings.form')}
        validationBehavior="aria"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        {failure && (
          <p
            id={errorId}
            role="alert"
            tabIndex={-1}
            className="block-schemaForm__failure"
          >
            {failure}
          </p>
        )}
        {schema.fieldsets.map((fieldset) => {
          const fields = fieldset.fields.map((id) => {
            const field = schema.properties[id];
            const Field =
              fieldComponents[getFactory(field) ?? ''] ??
              fieldComponents.label_text_field;
            if (!field) return null;
            return (
              <Field
                key={id}
                id={id}
                field={field}
                value={values[id]}
                onChange={(value) => setValue(id, value)}
                isRequired={schema.required?.includes(id)}
                errorMessage={errors[id]}
              />
            );
          });
          return hasTitles ? (
            <fieldset key={fieldset.id} className="block-schemaForm__fieldset">
              <legend>{fieldset.title}</legend>
              {fields}
            </fieldset>
          ) : (
            <div key={fieldset.id} className="block-schemaForm__fieldset">
              {fields}
            </div>
          );
        })}
        {Captcha && data.captcha_props && (
          <Captcha
            key={attempt}
            captchaProps={data.captcha_props}
            value={values[CAPTCHA_FIELD]}
            onChange={setValue}
            errorMessage={errors[CAPTCHA_FIELD]}
          />
        )}
        <div className="block-schemaForm__buttons">
          <Button
            type="submit"
            variant="primary"
            accent
            isPending={isSubmitting}
          >
            {data.submit_label || t('formBlock.settings.submit')}
          </Button>
          {data.show_cancel && (
            <Button variant="neutral" onPress={reset}>
              {data.cancel_label || t('formBlock.settings.cancel')}
            </Button>
          )}
        </div>
      </Form>
    </div>
  );
}
