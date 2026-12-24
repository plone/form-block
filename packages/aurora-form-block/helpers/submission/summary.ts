import {
  escapeHTML,
  formatAnswer,
  getSummary,
  type FormSchema,
  type FormValues,
} from '@plone/form-block';

/**
 * The answers of a form as an HTML list, for the `${formfields}` variable of
 * the thank you message. Everything the visitor typed is escaped.
 */
export const summaryHTML = (
  schema: FormSchema,
  submission: FormValues,
  locale: string,
  labels: { yes: string; no: string },
): string => {
  const items = getSummary(schema, submission).map((item) => {
    const lines = formatAnswer(item, locale, labels).map(escapeHTML);
    return `<dt>${escapeHTML(item.title)}</dt><dd>${lines.join('<br>')}</dd>`;
  });
  return items.length ? `<dl>${items.join('')}</dl>` : '';
};
