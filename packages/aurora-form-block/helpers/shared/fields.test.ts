import { describe, expect, it } from 'vitest';
import { asList, attempt, getOptions, staticHTML } from './fields';

describe('fields', () => {
  it.each([
    [undefined, []],
    ['', []],
    ['a\n b \r\n\nc', ['a', 'b', 'c']],
    [
      ['a', 1],
      ['a', '1'],
    ],
  ])('reads the list %j', (value, expected) => {
    expect(asList(value)).toEqual(expected);
  });

  it('takes the options from the choices, or else from the values', () => {
    expect(getOptions({ choices: [['a', 'A']], values: ['b'] })).toEqual([
      { value: 'a', label: 'A' },
    ]);
    expect(getOptions({ values: ['b'] })).toEqual([{ value: 'b', label: 'b' }]);
    expect(getOptions({})).toEqual([]);
  });

  it('gives null for a value that cannot be read', () => {
    expect(attempt(() => 1)).toBe(1);
    expect(
      attempt(() => {
        throw new Error('no date');
      }),
    ).toBeNull();
  });

  it('reads the HTML of a text, whichever way it is stored', () => {
    expect(staticHTML({ data: '<p>a</p>' })).toBe('<p>a</p>');
    expect(staticHTML('<p>b</p>')).toBe('<p>b</p>');
    expect(staticHTML(null)).toBe('');
    expect(staticHTML({ data: 1 })).toBe('');
  });
});
