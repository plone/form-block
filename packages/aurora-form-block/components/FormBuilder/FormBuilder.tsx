import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button as IconButton } from 'react-aria-components';
import { AddIcon, PencilIcon } from '@plone/icons';
import { Button, Menu, MenuItem, MenuTrigger } from '@plone/quanta';
import { ItemDialog } from '@plone/cmsui/components/ObjectListWidget/ItemDialog';
import { RemoveItemDialog } from '@plone/cmsui/components/ObjectListWidget/RemoveItemDialog';
import {
  ItemActions,
  iconButtonClass,
  type ItemAction,
} from '@plone/cmsui/components/ObjectListWidget/ItemActions';
import { type FormFieldset, type FormSchema } from '@plone/form-block';
import {
  addField,
  addFieldset,
  duplicateField,
  editField,
  getFieldSettings,
  moveField,
  moveFieldset,
  removeField,
  removeFieldset,
  renameFieldset,
  type FieldSettings,
} from '@plone/form-block/editor';
import {
  factoryTitle,
  fieldSettingsSchema,
  fromItem,
  toItem,
} from '../../helpers/editor/fieldSettings';
import { getOptions } from '../../helpers/shared/options';
import { FieldList } from './FieldList';

interface FormBuilderProps {
  /** The schema of the form, without its captcha. */
  schema: FormSchema;
  onChange: (schema: FormSchema) => void;
}

/** What a dialog of the builder is about. */
type Editing =
  | { kind: 'field'; id: string | null; settings: FieldSettings }
  | { kind: 'fieldset'; id: string | null; title: string };

type Removing = { kind: 'field' | 'fieldset'; id: string; title: string };

/**
 * Builds a form on the page: editors see the form as visitors do, add fields,
 * edit their settings in a dialog, and drag them into place.
 */
export function FormBuilder({ schema, onChange }: FormBuilderProps) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<Editing | null>(null);
  const [removing, setRemoving] = useState<Removing | null>(null);
  const { fieldFactories } = getOptions();
  const { fieldsets } = schema;
  const hasFieldsets = fieldsets.length > 1;

  const onFieldAction = (
    { fields }: FormFieldset,
    id: string,
    action: ItemAction,
  ) => {
    const index = fields.indexOf(id);
    switch (action) {
      case 'moveUp':
        onChange(moveField(schema, id, index - 1));
        break;
      case 'moveDown':
        onChange(moveField(schema, id, index + 1));
        break;
      case 'duplicate':
        onChange(duplicateField(schema, id));
        break;
      case 'remove':
        setRemoving({
          kind: 'field',
          id,
          title: schema.properties[id]?.title || id,
        });
        break;
    }
  };

  const onFieldsetAction = (
    { id, title }: FormFieldset,
    action: ItemAction,
  ) => {
    const index = fieldsets.findIndex((fieldset) => fieldset.id === id);
    if (action === 'moveUp') onChange(moveFieldset(schema, id, index - 1));
    if (action === 'moveDown') onChange(moveFieldset(schema, id, index + 1));
    if (action === 'remove') setRemoving({ kind: 'fieldset', id, title });
  };

  const save = (item: Parameters<typeof fromItem>[0]) => {
    if (editing?.kind === 'field') {
      const settings = fromItem(item);
      onChange(
        editing.id === null
          ? addField(schema, settings)
          : editField(schema, editing.id, settings),
      );
    } else if (editing) {
      const title = String(item.title);
      onChange(
        editing.id === null
          ? addFieldset(schema, title)
          : renameFieldset(schema, editing.id, title),
      );
    }
    setEditing(null);
  };

  const addFieldMenu = (fieldset: FormFieldset) => (
    <MenuTrigger>
      <Button variant="primary" className="self-start">
        <span className="flex items-center gap-1.5 px-1">
          <AddIcon aria-hidden size="sm" />
          {t('formBlock.builder.addField')}
        </span>
      </Button>
      <Menu
        aria-label={t('formBlock.builder.addField')}
        onAction={(factory) =>
          setEditing({
            kind: 'field',
            id: null,
            settings: { factory: String(factory), fieldset: fieldset.id },
          })
        }
      >
        {fieldFactories.map((factory) => (
          <MenuItem key={factory} id={factory}>
            {factoryTitle(factory, t)}
          </MenuItem>
        ))}
      </Menu>
    </MenuTrigger>
  );

  return (
    <div className="flex flex-col gap-6">
      {fieldsets.map((fieldset, index) => (
        <section
          key={fieldset.id}
          aria-label={fieldset.title}
          className="flex flex-col gap-3"
        >
          {hasFieldsets && (
            <div className="flex items-center gap-1">
              <h3 className="m-0 min-w-0 flex-1 truncate text-lg font-semibold text-quanta-denim">
                {fieldset.title}
              </h3>
              <IconButton
                aria-label={t('formBlock.builder.renameFieldset', {
                  title: fieldset.title,
                })}
                className={iconButtonClass}
                onPress={() =>
                  setEditing({
                    kind: 'fieldset',
                    id: fieldset.id,
                    title: fieldset.title,
                  })
                }
              >
                <PencilIcon />
              </IconButton>
              <ItemActions
                title={fieldset.title}
                index={index}
                count={fieldsets.length}
                canDuplicate={false}
                onAction={(action) => onFieldsetAction(fieldset, action)}
              />
            </div>
          )}
          <FieldList
            schema={schema}
            fieldset={fieldset}
            onMove={(id, position) => onChange(moveField(schema, id, position))}
            onEdit={(id) =>
              setEditing({
                kind: 'field',
                id,
                settings: getFieldSettings(schema, id),
              })
            }
            onAction={(id, action) => onFieldAction(fieldset, id, action)}
          />
          {addFieldMenu(fieldset)}
        </section>
      ))}
      <Button
        variant="neutral"
        className="self-start"
        onPress={() => setEditing({ kind: 'fieldset', id: null, title: '' })}
      >
        <span className="flex items-center gap-1.5 px-1">
          <AddIcon aria-hidden size="sm" />
          {t('formBlock.builder.addFieldset')}
        </span>
      </Button>

      {editing?.kind === 'field' && (
        <ItemDialog
          item={toItem(editing.settings, editing.id ?? 'new')}
          isNew={editing.id === null}
          itemName={factoryTitle(editing.settings.factory ?? '', t)}
          schema={fieldSettingsSchema(schema, editing.settings, t)}
          schemaEnhancer={({ formData }) =>
            fieldSettingsSchema(schema, fromItem(formData), t)
          }
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      {editing?.kind === 'fieldset' && (
        <ItemDialog
          item={{ '@id': editing.id ?? 'new', title: editing.title }}
          isNew={editing.id === null}
          itemName={t('formBlock.field.fieldset')}
          schema={{
            fieldsets: [
              {
                id: 'default',
                title: t('formBlock.field.fieldset'),
                fields: ['title'],
              },
            ],
            properties: { title: { title: t('formBlock.field.title') } },
            required: ['title'],
          }}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}
      <RemoveItemDialog
        title={removing?.title ?? null}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) {
            const remove =
              removing.kind === 'field' ? removeField : removeFieldset;
            onChange(remove(schema, removing.id));
          }
          setRemoving(null);
        }}
      />
    </div>
  );
}
