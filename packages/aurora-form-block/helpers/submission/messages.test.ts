import { describe, expect, it } from 'vitest';
import { errorMessage } from './messages';

describe('messages', () => {
  it('writes the size of a file for people', () => {
    const t = (_: string, options?: Record<string, unknown>) =>
      String(options?.limit);
    const limit = (value: number) =>
      errorMessage({ code: 'fileSize', limit: value }, t);
    expect(limit(1048576)).toBe('1 MB');
    expect(limit(1572864)).toBe('1.5 MB');
    expect(limit(2048)).toBe('2 KB');
    expect(errorMessage({ code: 'minLength', limit: 3 }, t)).toBe('3');
  });
});
