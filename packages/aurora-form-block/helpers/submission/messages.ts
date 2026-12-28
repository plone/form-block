import type { ValidationError } from '@plone/form-block';

type Translate = (key: string, options?: Record<string, unknown>) => string;

const formatSize = (bytes: number): string =>
  bytes < 1024 * 1024
    ? `${Math.round(bytes / 1024)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1).replace(/\.0$/, '')} MB`;

/** What is wrong with a value, in the language of the visitor. */
export const errorMessage = (
  { code, limit }: ValidationError,
  t: Translate,
): string =>
  t(`formBlock.errors.${code}`, {
    limit: code === 'fileSize' ? formatSize(Number(limit)) : limit,
  });
