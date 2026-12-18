import { beforeEach, describe, expect, it } from 'vitest';
import { clearStoredFormState } from './storage';

const read = (key: string) => JSON.parse(localStorage.getItem(key) as string);

describe('clearStoredFormState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('removes only the submitted form from both maps', () => {
    localStorage.setItem(
      'formBlocks',
      JSON.stringify({
        'form-a': { first_name: 'Jane' },
        'form-b': { first_name: 'John', privacy: true },
      }),
    );
    localStorage.setItem(
      'formBlocksError',
      JSON.stringify({ 'form-a': 'error', 'form-b': 'error' }),
    );

    clearStoredFormState('form-b');

    expect(read('formBlocks')).toEqual({ 'form-a': { first_name: 'Jane' } });
    expect(read('formBlocksError')).toEqual({ 'form-a': 'error' });
  });

  it('keeps the drafts when the error map is empty', () => {
    localStorage.setItem(
      'formBlocks',
      JSON.stringify({ 'form-a': { first_name: 'Jane' }, 'form-b': {} }),
    );
    localStorage.setItem('formBlocksError', '{}');

    clearStoredFormState('form-b');

    expect(read('formBlocks')).toEqual({ 'form-a': { first_name: 'Jane' } });
    expect(read('formBlocksError')).toEqual({});
  });

  it('does not throw when nothing is stored', () => {
    expect(() => clearStoredFormState('form-b')).not.toThrow();
    expect(read('formBlocks')).toEqual({});
    expect(read('formBlocksError')).toEqual({});
  });

  it('does not throw when the stored data is not valid JSON', () => {
    localStorage.setItem('formBlocks', 'not json');

    expect(() => clearStoredFormState('form-b')).not.toThrow();
    expect(read('formBlocks')).toEqual({});
  });
});
