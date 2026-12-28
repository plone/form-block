import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Cell,
  Column,
  Heading,
  Link,
  ModalSheet,
  Pagination,
  Row,
  Spinner,
  Table,
  TableBody,
  TableHeader,
} from '@plone/quanta';
import { CAPTCHA_FIELD, formatLongDateTime } from '@plone/form-block';
import { type StoredFormItem } from '@plone/form-block/editor';
import {
  clearStoredData,
  exportURL,
  fetchStoredData,
  getCell,
  getColumns,
  sortItems,
} from '../../helpers/answers/storedData';

/** How many answers a page of the table shows. */
const PAGE_SIZE = 10;

interface StoredDataProps {
  /** The path of the content that holds the form. */
  path: string;
  blockId: string;
}

type Sort = { column: string; direction: 'ascending' | 'descending' };

/** The answers that a form stored: a table, an export, and a way to clear. */
export function StoredData({ path, blockId }: StoredDataProps) {
  const { t, i18n } = useTranslation();
  const [items, setItems] = useState<StoredFormItem[] | null>(null);
  const [error, setError] = useState('');
  const [sort, setSort] = useState<Sort | null>(null);
  const [page, setPage] = useState(0);
  const [isConfirming, setConfirming] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetchStoredData(path, blockId, controller.signal)
      .then(setItems)
      .catch(() => {
        if (!controller.signal.aborted) setError(t('formBlock.data.loadError'));
      });
    return () => controller.abort();
  }, [path, blockId, t]);

  const clear = async () => {
    setConfirming(false);
    try {
      await clearStoredData(path, blockId);
      setItems([]);
      setPage(0);
      setError('');
    } catch {
      setError(t('formBlock.data.clearError'));
    }
  };

  const labels = { yes: t('formBlock.yes'), no: t('formBlock.no') };
  const columns = getColumns(items ?? []).filter(
    ({ id }) => id !== CAPTCHA_FIELD,
  );
  const sorted =
    items && sort
      ? sortItems(items, sort.column, sort.direction, labels)
      : (items ?? []);
  const rows = sorted.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  const renderCell = (item: StoredFormItem, column: string) => {
    const value = item[column]?.value;
    if (column === 'date' && value) {
      return formatLongDateTime(value, i18n.language);
    }
    const { text, url } = getCell(value, labels);
    return url ? <Link href={url}>{text}</Link> : text;
  };

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="m-0 text-sm text-quanta-candy">
          {error}
        </p>
      )}
      {!items && !error && <Spinner aria-label={t('formBlock.data.loading')} />}
      {items && (
        <div className="flex flex-wrap items-center gap-2">
          <p className="m-0 flex-1 text-sm text-quanta-iron" role="status">
            {t('formBlock.data.items', { count: items.length })}
          </p>
          {items.length > 0 && (
            <>
              <Link href={exportURL(path, blockId)} download>
                {t('formBlock.data.export')}
              </Link>
              <Button variant="destructive" onPress={() => setConfirming(true)}>
                {t('formBlock.data.clear')}
              </Button>
            </>
          )}
        </div>
      )}
      {items && items.length > 0 && (
        <>
          <Table
            aria-label={t('formBlock.data.title')}
            sortDescriptor={sort ?? undefined}
            onSortChange={({ column, direction }) =>
              setSort({ column: String(column), direction })
            }
          >
            <TableHeader>
              {columns.map(({ id, title }, index) => (
                <Column
                  key={id}
                  id={id}
                  isRowHeader={index === 0}
                  allowsSorting
                  minWidth={140}
                >
                  {title}
                </Column>
              ))}
            </TableHeader>
            <TableBody>
              {rows.map((item) => (
                <Row key={String(item.id)} id={String(item.id)}>
                  {columns.map(({ id }) => (
                    <Cell key={id}>{renderCell(item, id)}</Cell>
                  ))}
                </Row>
              ))}
            </TableBody>
          </Table>
          <Pagination
            aria-label={t('formBlock.data.pages')}
            totalPages={Math.ceil(items.length / PAGE_SIZE)}
            currentPage={page}
            onPageChange={setPage}
            prevLabel={t('formBlock.data.previous')}
            nextLabel={t('formBlock.data.next')}
            pageLabel={t('formBlock.data.page')}
          />
        </>
      )}
      <ModalSheet
        isOpen={isConfirming}
        onOpenChange={setConfirming}
        className="[--modal-max-width:400px]"
      >
        <Heading slot="title" className="mb-2 text-xl font-bold">
          {t('formBlock.data.clearTitle')}
        </Heading>
        <p className="text-sm text-quanta-iron">
          {t('formBlock.data.clearDescription')}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="neutral" onPress={() => setConfirming(false)}>
            {t('formBlock.settings.cancel')}
          </Button>
          <Button variant="destructive" accent onPress={clear}>
            {t('formBlock.data.clear')}
          </Button>
        </div>
      </ModalSheet>
    </div>
  );
}
