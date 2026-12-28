import { formatLongDateTime, formatShortDate } from './date';
import { getFactory } from '../schema/schema';
import type { SummaryItem } from '../submission/submission';

/**
 * An answer as text to show to the visitor, one item in each line.
 *
 * @param item The answer, from `getSummary`.
 * @param locale The language of the visitor.
 * @param labels The texts for a checkbox.
 */
export const formatAnswer = (
  { field, value }: Pick<SummaryItem, 'field' | 'value'>,
  locale: string,
  labels: { yes: string; no: string },
): string[] => {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'boolean') return [value ? labels.yes : labels.no];
  switch (getFactory(field)) {
    case 'label_date_field':
      return [formatShortDate(value as string, locale)];
    case 'label_datetime_field':
      return [formatLongDateTime(value as string, locale)];
    default:
      return [String(value)];
  }
};
