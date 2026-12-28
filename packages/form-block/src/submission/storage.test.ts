import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearStoredFormState,
  getDraft,
  hasStoredError,
  saveDraft,
  storeError,
} from './storage';

const read = (key: string) => JSON.parse(localStorage.getItem(key) as string);

describe('clearStoredFormState', () => {
  const original = globalThis.localStorage;

  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
      clear: () => store.clear(),
    });
  });

  afterEach(() => {
    vi.stubGlobal('localStorage', original);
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

describe('drafts and errors', () => {
  beforeEach(() => localStorage.clear());

  it('saves a draft for each form, without the captcha', () => {
    saveDraft('a', { name: 'Ada', captchaWidget: '8', captchaToken: 'x' });
    saveDraft('b', { name: 'Grace' });
    expect(getDraft('a')).toEqual({ name: 'Ada' });
    expect(getDraft('b')).toEqual({ name: 'Grace' });
    expect(getDraft('c')).toEqual({});
  });

  it('says when the browser could not save the draft', () => {
    vi.stubGlobal('localStorage', {
      getItem: () => null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
    });
    expect(saveDraft('a', { file: 'large' })).toBe(false);
    vi.unstubAllGlobals();
  });

  it.each(['null', '[]', '"text"', '{"a": "text"}'])(
    'ignores the stored value %s',
    (stored) => {
      localStorage.setItem('formBlocks', stored);
      expect(getDraft('a')).toEqual({});
    },
  );

  it('remembers a failed submission until the next good one', () => {
    expect(hasStoredError('a')).toBe(false);
    storeError('a');
    expect(hasStoredError('a')).toBe(true);
    expect(hasStoredError('b')).toBe(false);
    clearStoredFormState('a');
    expect(hasStoredError('a')).toBe(false);
  });
});
