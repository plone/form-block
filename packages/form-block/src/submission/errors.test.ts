import { describe, expect, it } from 'vitest';
import { parseSubmissionError } from './errors';

describe('parseSubmissionError', () => {
  it.each([
    [{ message: 'Refused' }, 'Refused'],
    [{ error: { message: 'Inner' }, message: 'Outer' }, 'Inner'],
    [{}, ''],
    [undefined, ''],
    [{ message: 42 }, ''],
  ])('reads the message of %j', (body, message) => {
    expect(parseSubmissionError(body)).toEqual({ message, fields: {} });
  });

  it('separates the errors of fields from the ones of the form', () => {
    const message = JSON.stringify([
      { message: "'name' is a required property" },
      { message: 'Too short', field: 'message' },
      { message: 'Too odd', field: 'message' },
      null,
      { field: 'email' },
      { message: 'Closed' },
    ]);
    expect(parseSubmissionError({ message })).toEqual({
      message: "'name' is a required property - Closed",
      fields: { message: 'Too short' },
    });
  });
});
