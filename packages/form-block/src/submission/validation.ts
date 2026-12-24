import { CAPTCHA_FIELD, getFactory } from '../schema/schema';
import type {
  FileValue,
  FormField,
  FormSchema,
  FormValues,
} from '../schema/types';

export type ValidationCode =
  | 'required'
  | 'unchecked'
  | 'email'
  | 'minLength'
  | 'maxLength'
  | 'minimum'
  | 'maximum'
  | 'fileSize'
  | 'fileType';

/** What is wrong with a value. `limit` is the limit it breaks, if any. */
export interface ValidationError {
  code: ValidationCode;
  limit?: number | string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const toNumber = (value: unknown): number | undefined => {
  if (value === undefined || value === null || value === '') return undefined;
  const number = Number(value);
  return Number.isNaN(number) ? undefined : number;
};

const isEmpty = (value: unknown): boolean =>
  value === undefined ||
  value === null ||
  value === '' ||
  (Array.isArray(value) && value.length === 0);

/**
 * Whether a file is of one of the types in `accept`, a list like the one of
 * the HTML attribute: `.pdf, image/*, text/plain`.
 */
export const isAcceptedFile = (file: FileValue, accept?: string): boolean => {
  const types = (accept ?? '')
    .split(',')
    .map((type) => type.trim().toLowerCase())
    .filter(Boolean);
  if (!types.length) return true;
  const name = file.filename.toLowerCase();
  const contentType = file['content-type'].toLowerCase();
  return types.some((type) => {
    if (type === '*' || type === '*/*') return true;
    if (type.startsWith('.')) return name.endsWith(type);
    if (type.endsWith('/*')) return contentType.startsWith(type.slice(0, -1));
    return contentType === type;
  });
};

/** What is wrong with the value of one field, or `undefined`. */
export const validateField = (
  field: FormField,
  value: unknown,
  required = false,
): ValidationError | undefined => {
  if (field.type === 'boolean') {
    return required && value !== true ? { code: 'unchecked' } : undefined;
  }
  if (isEmpty(value)) {
    return required ? { code: 'required' } : undefined;
  }

  if (typeof value === 'string') {
    if (
      ['label_email', 'Email'].includes(getFactory(field) ?? '') &&
      !EMAIL.test(value)
    ) {
      return { code: 'email' };
    }
    const minLength = toNumber(field.minLength);
    if (minLength !== undefined && value.length < minLength) {
      return { code: 'minLength', limit: minLength };
    }
    const maxLength = toNumber(field.maxLength);
    if (maxLength !== undefined && value.length > maxLength) {
      return { code: 'maxLength', limit: maxLength };
    }
  }

  if (field.type === 'number' || field.type === 'integer') {
    const number = Number(value);
    const minimum = toNumber(field.minimum);
    if (minimum !== undefined && number < minimum) {
      return { code: 'minimum', limit: minimum };
    }
    const maximum = toNumber(field.maximum);
    if (maximum !== undefined && number > maximum) {
      return { code: 'maximum', limit: maximum };
    }
  }

  if (typeof value === 'object' && 'filename' in (value as object)) {
    const file = value as FileValue;
    const size = toNumber(field.size);
    if (size && file.size !== undefined && file.size > size) {
      return { code: 'fileSize', limit: size };
    }
    if (!isAcceptedFile(file, field.accept)) {
      return { code: 'fileType', limit: field.accept };
    }
  }
  return undefined;
};

/** What is wrong with the values of a form, by field. */
export const validateForm = (
  schema: FormSchema,
  values: FormValues,
): Record<string, ValidationError> =>
  Object.fromEntries(
    schema.fieldsets
      .flatMap((fieldset) => fieldset.fields)
      .filter((id) => id !== CAPTCHA_FIELD && schema.properties[id])
      .flatMap((id) => {
        const error = validateField(
          schema.properties[id],
          values[id],
          schema.required?.includes(id),
        );
        return error ? [[id, error] as const] : [];
      }),
  );
