import { Fragment, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { defineMessages, useIntl } from 'react-intl';
import { Form } from '@plone/volto/components/manage/Form';
import { submitForm } from '@plone/volto-form-block/actions/form';
import ThankYou from '@plone/volto-form-block/components/ThankYou/ThankYou';
import { flattenToAppURL } from '@plone/volto/helpers/Url/Url';
import { toast } from 'react-toastify';
import Toast from '@plone/volto/components/manage/Toast/Toast';
import { useLocation } from 'react-router-dom';
import qs from 'query-string';
import { renderToString } from 'react-dom/server';
import { Grid } from 'semantic-ui-react';
import config from '@plone/volto/registry';
import {
  clearStoredFormState,
  formatAnswer,
  getDraft,
  getHoneypot,
  getInitialValues,
  getSummary,
  getUncheckedRequired,
  hasStoredError,
  moveCaptchaLast,
  normalizeSchema,
  parseSubmissionError,
  prepareSubmission,
  saveDraft,
  storeError,
} from '@plone/form-block';
import type { FormBlockData, FormValues } from '@plone/form-block';

const messages = defineMessages({
  error: {
    id: 'Error',
    defaultMessage: 'Error',
  },
  submit: {
    id: 'Submit',
    defaultMessage: 'Submit',
  },
  errorSend: {
    id: 'Your form could not be sent. Please reload the page and try again. The data you entered will be retained.',
    defaultMessage:
      'Your form could not be sent. Please reload the page and try again. The data you entered will be retained.',
  },
  errorCaptcha: {
    id: 'Your form could not be sent. Please try again later.',
    defaultMessage: 'Your form could not be sent. Please try again later.',
  },
  cancel: {
    id: 'Cancel',
    defaultMessage: 'Cancel',
  },
  yes: {
    id: 'Yes',
    defaultMessage: 'Yes',
  },
  no: {
    id: 'No',
    defaultMessage: 'No',
  },
  requiredCheckbox: {
    id: 'requiredCheckbox',
    defaultMessage: '{field} is required to be checked.',
  },
});

interface FormBlockViewProps {
  data: FormBlockData;
  id: string;
  path: string;
}

const showError = (title: string, content = '', autoClose?: false) =>
  toast.error(<Toast error title={title} content={content} />, { autoClose });

const FormBlockView = ({ data, id, path }: FormBlockViewProps) => {
  const dispatch = useDispatch();
  const intl = useIntl();
  const location = useLocation();
  const lang = useSelector(
    (state: { intl: { locale: string } }) => state.intl.locale,
  );
  const [submitPressed, setSubmitPressed] = useState(false);
  const [submission, setSubmission] = useState<FormValues | null>(null);
  const blockConfig = config.blocks.blocksConfig.schemaForm;

  const schema = useMemo(
    () => moveCaptchaLast(normalizeSchema(data.schema)),
    [data.schema],
  );
  const initialData = getInitialValues(schema, {
    draft: getDraft(id),
    query: qs.parse(location.search),
  });

  const submissionFailed = hasStoredError(id);
  useEffect(() => {
    if (submissionFailed) {
      showError(intl.formatMessage(messages.errorCaptcha));
    }
  }, [submissionFailed, intl]);

  const onSuccess = (submitted: FormValues) => {
    setSubmission(submitted);
    clearStoredFormState(id);

    const target = data.forward_user_to?.[0]?.['@id'];
    if (target) {
      window.location.href = flattenToAppURL(target);
    } else {
      const url = new URL(window.location.href);
      url.searchParams.set('send', 'true');
      window.history.pushState({}, '', url);
    }
  };

  const onError = (error: any) => {
    storeError(id);
    const { message, fields } = parseSubmissionError(error?.response?.body);

    if (
      error?.status === 400 &&
      ['Kein Captcha-Token angegeben.', 'No captcha token provided.'].includes(
        message,
      )
    ) {
      window.location.reload();
    }

    const details = [message, ...Object.values(fields)]
      .filter(Boolean)
      .join(' - ');
    showError(intl.formatMessage(messages.errorSend), details, false);
    setSubmitPressed(false);
  };

  const onSubmit = async (formData: FormValues) => {
    const values = { ...formData };
    const captcha: { provider?: string; props: object; token?: string } = {
      provider: data.captcha,
      props: data.captcha_props || {},
    };
    if (
      data.captcha === 'recaptcha' &&
      typeof values.captchaWidget === 'function'
    ) {
      captcha.token = await values.captchaWidget();
      delete values.captchaWidget;
    }

    const unchecked = getUncheckedRequired(schema, values);
    if (unchecked.length > 0) {
      unchecked.forEach((field) =>
        showError(intl.formatMessage(messages.requiredCheckbox, { field })),
      );
      return;
    }

    setSubmitPressed(true);
    const submitData = prepareSubmission(schema, values, {
      excludedFactories: blockConfig.filterFactorySend,
      honeypot: getHoneypot(data),
    });

    // submitForm is a thunk that resolves once the form is submitted; the base
    // redux Dispatch type doesn't surface the returned promise.
    try {
      await dispatch(submitForm(path, id, submitData, captcha));
      onSuccess(submitData);
    } catch (error) {
      onError(error);
    }
  };

  const yesNo = {
    yes: intl.formatMessage(messages.yes),
    no: intl.formatMessage(messages.no),
  };

  return (
    <div className="block schemaForm">
      {data.title && <h2>{data.title}</h2>}
      {data.description && (
        <p className="formDescription">{data.description}</p>
      )}
      {submission ? (
        <ThankYou
          data={data}
          formfields={renderToString(
            <Grid stackable columns={2}>
              {getSummary(schema, submission).map((item) => (
                <Grid.Row key={item.id}>
                  <Grid.Column className={`${item.id}-label`}>
                    {item.title}
                  </Grid.Column>
                  <Grid.Column className={`${item.id}-value`}>
                    {formatAnswer(item, lang, yesNo).map((line, index) => (
                      <Fragment key={index}>
                        {index > 0 && <br />}
                        {line}
                      </Fragment>
                    ))}
                  </Grid.Column>
                </Grid.Row>
              ))}
            </Grid>,
          )}
          submittedData={submission}
        />
      ) : (
        <Form
          schema={schema}
          formData={initialData}
          widgets={blockConfig.widgets}
          component={blockConfig.component}
          buttonComponent={blockConfig.buttonComponent}
          onSubmit={submitPressed ? () => {} : onSubmit}
          resetOnCancel={true}
          onChangeFormData={(formData: FormValues) => saveDraft(id, formData)}
          onCancel={data.show_cancel ? () => {} : null}
          submitLabel={data.submit_label || intl.formatMessage(messages.submit)}
          cancelLabel={data.cancel_label || intl.formatMessage(messages.cancel)}
          textButtons={true}
        />
      )}
    </div>
  );
};

export default FormBlockView;
