import { describe, expect, it } from 'vitest';
import { formatAnswer } from './answer';

const labels = { yes: 'Yes', no: 'No' };
const format = (factory: string, value: unknown) =>
  formatAnswer({ field: { factory }, value }, 'en', labels);

describe('formatAnswer', () => {
  it.each([
    ['label_text_field', 'Ada', ['Ada']],
    ['number', 0, ['0']],
    ['label_boolean_field', true, ['Yes']],
    ['label_boolean_field', false, ['No']],
    ['checkbox_group', ['Plone', 'Python'], ['Plone', 'Python']],
    ['label_date_field', '2026-12-23', ['12/23/2026']],
    ['label_text_field', undefined, []],
    ['label_text_field', null, []],
  ])('shows a %s answer %j as %j', (factory, value, expected) => {
    expect(format(factory, value)).toEqual(expected);
  });

  it('shows a date and time in the language of the visitor', () => {
    const value = new Date(2026, 11, 23, 9, 5).toISOString();
    const field = { factory: 'label_datetime_field' };
    expect(formatAnswer({ field, value }, 'en', labels)[0]).toContain('2026');
    expect(formatAnswer({ field, value }, 'pt-BR', labels)[0]).toContain(
      'dezembro',
    );
  });
});
