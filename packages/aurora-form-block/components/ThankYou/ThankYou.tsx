import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckboxIcon } from '@plone/icons';
import {
  substituteVariables,
  type FormBlockData,
  type FormSchema,
  type FormValues,
} from '@plone/form-block';
import { summaryHTML } from '../../helpers/submission/summary';

interface ThankYouProps {
  data: FormBlockData;
  schema: FormSchema;
  /** The answers, as the visitor submitted them. */
  submission: FormValues;
}

/** What a visitor sees after submitting the form. */
export function ThankYou({ data, schema, submission }: ThankYouProps) {
  const { t, i18n } = useTranslation();
  const ref = useRef<HTMLDivElement>(null);
  // The form that had the focus is gone.
  useEffect(() => ref.current?.focus(), []);

  const answers = summaryHTML(schema, submission, i18n.language, {
    yes: t('formBlock.yes'),
    no: t('formBlock.no'),
  });
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="status"
      className="block-schemaForm__thank-you"
    >
      <p className="block-schemaForm__success">
        <CheckboxIcon aria-hidden size="base" />
        {data.success || t('formBlock.settings.success_default')}
      </p>
      <div
        className="block-schemaForm__answers"
        dangerouslySetInnerHTML={{
          // The text of the editor, with the answers escaped.
          __html: substituteVariables(
            data.thankyou ?? '${formfields}',
            submission,
            { formfields: answers },
          ),
        }}
      />
    </div>
  );
}
