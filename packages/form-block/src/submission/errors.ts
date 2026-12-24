/** What a failed submission says. */
export interface SubmissionError {
  /** The message for the whole form, if there is one. */
  message: string;
  /** The messages of single fields, by field. */
  fields: Record<string, string>;
}

const parse = (message: string): unknown => {
  try {
    return JSON.parse(message);
  } catch {
    return undefined;
  }
};

/**
 * Read the answer of the backend to a submission it refused.
 *
 * The message is a text, or a JSON list of errors, each with a message and
 * maybe a field.
 */
export const parseSubmissionError = (body: unknown): SubmissionError => {
  const data = (body ?? {}) as {
    message?: unknown;
    error?: { message?: unknown };
  };
  const raw = data.error?.message ?? data.message ?? '';
  const text = typeof raw === 'string' ? raw : '';
  const errors = parse(text);
  if (!Array.isArray(errors)) {
    return { message: text, fields: {} };
  }
  const fields: Record<string, string> = {};
  const messages: string[] = [];
  errors.forEach((error: { message?: string; field?: string } | null) => {
    if (!error?.message) return;
    if (error.field) {
      fields[error.field] ??= error.message;
    } else {
      messages.push(error.message);
    }
  });
  return { message: messages.join(' - '), fields };
};
