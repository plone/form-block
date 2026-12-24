import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  clearStoredData,
  exportURL,
  fetchStoredData,
  getCell,
  getColumns,
  sortItems,
} from './storedData';

const labels = { yes: 'Yes', no: 'No' };

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('stored data', () => {
  const items = [
    {
      id: 1,
      block_id: { value: 'a' },
      name: { label: 'Name', value: 'Item 10' },
      date: { label: 'Date', value: '2026-01-02T10:00:00' },
    },
    {
      id: 2,
      block_id: { value: 'a' },
      name: { label: 'Name', value: 'Item 9' },
      agree: { label: 'Agree', value: true },
    },
    { id: 3, block_id: { value: 'b' }, name: { value: 'Other form' } },
  ] as never[];

  it('loads the answers of one form', async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ items }));
    vi.stubGlobal('fetch', fetchMock);
    await expect(fetchStoredData('/contact', 'a')).resolves.toHaveLength(2);
    expect(fetchMock.mock.calls[0][0]).toBe(
      '/@form-block-data/contact?block_id=a',
    );
  });

  it('throws when the backend refuses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(null, { status: 401 })),
    );
    await expect(fetchStoredData('/contact', 'a')).rejects.toThrow('401');
    await expect(clearStoredData('/contact', 'a')).rejects.toThrow('401');
  });

  it('has a column for each field, with the date at the end', () => {
    expect(getColumns(items)).toEqual([
      { id: 'name', title: 'Name' },
      { id: 'agree', title: 'Agree' },
      { id: 'date', title: 'Date' },
    ]);
  });

  it.each([
    [undefined, { text: '' }],
    [true, { text: 'Yes' }],
    [['a', 'b'], { text: 'a, b' }],
    [0, { text: '0' }],
    [
      { filename: 'a.pdf', url: '/a.pdf' },
      { text: 'a.pdf', url: '/a.pdf' },
    ],
  ])('shows %j', (value, expected) => {
    expect(getCell(value, labels)).toEqual(expected);
  });

  it('sorts numbers inside a text by their value', () => {
    const names = (direction: 'ascending' | 'descending') =>
      sortItems(items.slice(0, 2), 'name', direction, labels).map(
        (item) => item.name.value,
      );
    expect(names('ascending')).toEqual(['Item 9', 'Item 10']);
    expect(names('descending')).toEqual(['Item 10', 'Item 9']);
  });

  it('exports one form', () => {
    expect(exportURL('/contact', 'a b')).toBe(
      '/@form-block-export/contact?block_id=a+b',
    );
  });
});
