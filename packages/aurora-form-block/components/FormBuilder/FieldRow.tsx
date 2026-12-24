import { useTranslation } from 'react-i18next';
import { Button, GridListItem } from 'react-aria-components';
import { DraggableIcon, PencilIcon } from '@plone/icons';
import {
  ItemActions,
  iconButtonClass,
  type ItemAction,
} from '@plone/cmsui/components/ObjectListWidget/ItemActions';
import { getFactory, type FormField } from '@plone/form-block';
import { factoryTitle } from '../../helpers/editor/fieldSettings';
import { getOptions } from '../../helpers/shared/options';

interface FieldRowProps {
  id: string;
  field: FormField;
  isRequired: boolean;
  index: number;
  count: number;
  onEdit: () => void;
  onAction: (action: ItemAction) => void;
}

/**
 * One field in the form builder: the field as visitors see it, with a handle
 * to drag it, a button for its settings, and a menu.
 */
export function FieldRow({
  id,
  field,
  isRequired,
  index,
  count,
  onEdit,
  onAction,
}: FieldRowProps) {
  const { t } = useTranslation();
  const { fieldComponents } = getOptions();
  const factory = getFactory(field) ?? 'label_text_field';
  const Field = fieldComponents[factory] ?? fieldComponents.label_text_field;
  const title = field.title || id;

  return (
    <GridListItem
      id={id}
      textValue={title}
      className={({ isFocusVisible, isDragging, isDropTarget }) => `
        group/row rounded-lg border bg-quanta-air outline-hidden transition-shadow
        hover:border-quanta-azure
        ${isDropTarget ? 'border-quanta-sapphire' : 'border-quanta-smoke'}
        ${isFocusVisible ? 'ring-2 ring-quanta-cobalt' : ''}
        ${isDragging ? 'opacity-60 shadow-lg' : ''}
      `}
    >
      <div className="flex items-start gap-1 p-1.5">
        <Button
          slot="drag"
          className={`
            ${iconButtonClass}
            cursor-grab
          `}
        >
          <DraggableIcon />
        </Button>
        <div className="min-w-0 flex-1 px-1 py-1.5">
          {factory === 'hidden' ? (
            <p className="text-sm text-quanta-pigeon">
              {title} · {factoryTitle(factory, t)}
            </p>
          ) : (
            // A picture of the field: the editor changes its settings, and
            // does not fill it in.
            <div inert className="block-schemaForm__preview">
              <Field
                id={id}
                field={field}
                value={field.default}
                onChange={() => {}}
                isRequired={isRequired}
              />
            </div>
          )}
        </div>
        <Button
          aria-label={t('formBlock.builder.edit', { title })}
          onPress={onEdit}
          className={iconButtonClass}
        >
          <PencilIcon />
        </Button>
        <ItemActions
          title={title}
          index={index}
          count={count}
          canDuplicate
          onAction={onAction}
        />
      </div>
    </GridListItem>
  );
}
