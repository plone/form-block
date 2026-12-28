import { useTranslation } from 'react-i18next';
import { GridList, useDragAndDrop } from 'react-aria-components';
import type { ItemAction } from '@plone/cmsui/components/ObjectListWidget/ItemActions';
import { dropIndex } from '@plone/cmsui/components/ObjectListWidget/objectList';
import type { FormFieldset, FormSchema } from '@plone/form-block';
import { FieldRow } from './FieldRow';

const DRAG_TYPE = 'application/x-plone-form-field';

interface FieldListProps {
  schema: FormSchema;
  fieldset: FormFieldset;
  onMove: (id: string, position: number) => void;
  onEdit: (id: string) => void;
  onAction: (id: string, action: ItemAction) => void;
}

/** The fields of a fieldset. They reorder by dragging, or with their menu. */
export function FieldList({
  schema,
  fieldset,
  onMove,
  onEdit,
  onAction,
}: FieldListProps) {
  const { t } = useTranslation();
  const { fields } = fieldset;
  const { dragAndDropHooks } = useDragAndDrop({
    isDisabled: fields.length < 2,
    getItems: (keys) =>
      [...keys].map((key) => ({
        [DRAG_TYPE]: String(key),
        'text/plain': schema.properties[String(key)]?.title ?? String(key),
      })),
    acceptedDragTypes: [DRAG_TYPE],
    onReorder: ({ keys, target }) => {
      const id = String([...keys][0]);
      const from = fields.indexOf(id);
      const over = fields.indexOf(String(target.key));
      if (from < 0 || over < 0) return;
      const to = dropIndex(from, over, target.dropPosition);
      if (to !== from) onMove(id, to);
    },
  });

  return (
    <GridList
      aria-label={t('formBlock.builder.fields', { title: fieldset.title })}
      keyboardNavigationBehavior="tab"
      dragAndDropHooks={dragAndDropHooks}
      // The rows show the settings of their fields, which change.
      dependencies={[schema]}
      className="flex flex-col gap-2 outline-hidden"
      renderEmptyState={() => (
        <p className="m-0 rounded-lg border-[1.5px] border-dashed border-quanta-smoke px-4 py-5 text-center text-sm text-quanta-pigeon">
          {t('formBlock.builder.empty')}
        </p>
      )}
    >
      {fields
        .filter((id) => schema.properties[id])
        .map((id, index, shown) => (
          <FieldRow
            key={id}
            id={id}
            field={schema.properties[id]}
            isRequired={!!schema.required?.includes(id)}
            index={index}
            count={shown.length}
            onEdit={() => onEdit(id)}
            onAction={(action) => onAction(id, action)}
          />
        ))}
    </GridList>
  );
}
