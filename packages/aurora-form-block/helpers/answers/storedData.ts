import {
  buildColumnOrder,
  getFieldMeta,
  selectBlockItems,
  type StoredFormItem,
} from '@plone/form-block/editor';
import type { StoredData } from '../../client';

const DATA_ROUTE = '/@form-block-data';
const EXPORT_ROUTE = '/@form-block-export';

const routeURL = (route: string, path: string, blockId: string) =>
  `${route}${path}?${new URLSearchParams({ block_id: blockId })}`;

/** The URL that downloads the stored answers of a form. */
export const exportURL = (path: string, blockId: string): string =>
  routeURL(EXPORT_ROUTE, path, blockId);

/** The stored answers of a form. */
export const fetchStoredData = async (
  path: string,
  blockId: string,
  signal?: AbortSignal,
): Promise<StoredFormItem[]> => {
  const response = await fetch(routeURL(DATA_ROUTE, path, blockId), {
    credentials: 'include',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!response.ok) throw new Error(String(response.status));
  const result = (await response.json()) as StoredData;
  return selectBlockItems({ result }, blockId);
};

/** Deletes the stored answers of a form. */
export const clearStoredData = async (
  path: string,
  blockId: string,
): Promise<void> => {
  const response = await fetch(routeURL(DATA_ROUTE, path, blockId), {
    method: 'DELETE',
    credentials: 'include',
  });
  if (!response.ok) throw new Error(String(response.status));
};

export interface StoredColumn {
  id: string;
  title: string;
}

/** The columns of the table: a column for each field that any answer has. */
export const getColumns = (items: StoredFormItem[]): StoredColumn[] =>
  buildColumnOrder(items).map((id) => ({
    id,
    title: getFieldMeta(items, id)?.label || id,
  }));

/** An answer in a cell: a text, or a file to download. */
export type StoredCell = { text: string; url?: string };

export const getCell = (
  value: unknown,
  labels: { yes: string; no: string },
): StoredCell => {
  if (value === undefined || value === null) return { text: '' };
  if (typeof value === 'boolean') {
    return { text: value ? labels.yes : labels.no };
  }
  if (Array.isArray(value)) return { text: value.join(', ') };
  if (typeof value === 'object') {
    const { filename, url } = value as { filename?: string; url?: string };
    return { text: filename ?? '', url };
  }
  return { text: String(value) };
};

const collator = new Intl.Collator(undefined, { numeric: true });

/** The answers sorted by a column. */
export const sortItems = (
  items: StoredFormItem[],
  column: string,
  direction: 'ascending' | 'descending',
  labels: { yes: string; no: string },
): StoredFormItem[] => {
  const text = (item: StoredFormItem) =>
    getCell(item[column]?.value, labels).text;
  const sorted = [...items].sort((a, b) => collator.compare(text(a), text(b)));
  return direction === 'descending' ? sorted.reverse() : sorted;
};
