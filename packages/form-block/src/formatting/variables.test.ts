/* eslint-disable no-template-curly-in-string */
import { describe, it, expect } from 'vitest';
import { substituteVariables, unwrapVariable, wrapVariable } from './variables';

describe('wrapVariable', () => {
  it('wraps a field id', () => {
    expect(wrapVariable('email')).toBe('${email}');
  });

  it.each([undefined, ''])('returns %j as it is', (value) => {
    expect(wrapVariable(value)).toBe(value);
  });
});

describe('unwrapVariable', () => {
  it.each([
    ['${email}', 'email'],
    ['email', 'email'],
    ['', ''],
    [undefined, undefined],
  ])('turns %j into %j', (value, expected) => {
    expect(unwrapVariable(value)).toBe(expected);
  });
});

describe('substituteVariables', () => {
  it.each([
    ['one variable', 'Hi ${name}!', 'Hi Ada!'],
    ['several variables', '${name}: ${age}', 'Ada: 36'],
    ['a variable used twice', '${name}, ${name}', 'Ada, Ada'],
    ['the markup of the template', '<i>${name}</i>', '<i>Ada</i>'],
    ['a template without variables', 'Hi', 'Hi'],
    ['false and zero', '${no} ${zero}', 'false 0'],
  ])('handles %s', (_title, template, expected) => {
    const values = { name: 'Ada', age: 36, no: false, zero: 0 };
    expect(substituteVariables(template, values)).toBe(expected);
  });

  it.each([undefined, ''])('returns no text for the template %j', (value) => {
    expect(substituteVariables(value, { name: 'Ada' })).toBe('');
  });

  it.each(['missing', 'empty', 'none', 'constructor'])(
    'removes the variable %s, which has no value',
    (name) => {
      const values = { empty: undefined, none: null };
      expect(substituteVariables('Hi ${' + name + '}!', values)).toBe('Hi !');
    },
  );

  it('escapes the values', () => {
    expect(
      substituteVariables('${name}', { name: `<b title="x">'&'</b>` }),
    ).toBe('&lt;b title=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/b&gt;');
  });

  it('does not replace a variable inside a value', () => {
    const values = { name: '${email} ${formfields}', email: 'ada@example.org' };
    expect(
      substituteVariables('${name}', values, { formfields: '<b>x</b>' }),
    ).toBe('${email} ${formfields}');
  });

  it('keeps the replacement patterns of a value', () => {
    expect(substituteVariables('[${name}]', { name: "$$ $1 $' $`" })).toBe(
      '[$$ $1 $&#39; $`]',
    );
  });

  it('inserts fragments as they are, before a value of the same name', () => {
    expect(
      substituteVariables(
        '${formfields}',
        { formfields: 'value' },
        { formfields: '<b>$& fields</b>' },
      ),
    ).toBe('<b>$& fields</b>');
  });
});
