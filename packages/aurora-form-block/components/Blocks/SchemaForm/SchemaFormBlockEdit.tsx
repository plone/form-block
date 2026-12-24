import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button, ToggleButton, ToggleButtonGroup } from '@plone/quanta';
import { useWidgetContext } from '@plone/cmsui/components/Form/WidgetContext';
import {
  normalizeSchema,
  withoutCaptcha,
  type FormBlockData,
  type FormSchema,
} from '@plone/form-block';
import { getInitialData } from '../../../helpers/editor/initialData';
import { EditorBoundary } from '../../FormBuilder/EditorBoundary';
import { FormBuilder } from '../../FormBuilder/FormBuilder';
import { FormHeading } from '../../FormHeading/FormHeading';
import { StoredData } from '../../StoredData/StoredData';

interface SchemaFormBlockEditProps {
  data: FormBlockData;
  /** The id of the block. */
  block: string;
  selected?: boolean;
  setBlock: (data: FormBlockData) => void;
  onSelectBlock?: () => void;
}

type Mode = 'form' | 'data';

/**
 * The form block in the editor: the form builder and, for a form that stores
 * its answers, the answers. The settings of the block are in the sidebar.
 */
export default function SchemaFormBlockEdit({
  data,
  block,
  selected,
  setBlock,
  onSelectBlock,
}: SchemaFormBlockEditProps) {
  const { t } = useTranslation();
  const { mode: formMode, path } = useWidgetContext();
  const [mode, setMode] = useState<Mode>('form');
  const schema = useMemo(
    () => withoutCaptcha(normalizeSchema(data.schema)),
    [data.schema],
  );

  // The backend sends the emails with the settings that the block stores, so
  // a new form stores the defaults that the sidebar shows.
  const isNew = !data.schema;
  useEffect(() => {
    if (isNew) setBlock({ ...getInitialData(), ...data });
    // Once, when the editor adds the block.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isNew]);

  // The answers of a page that is not saved yet don't exist.
  const hasData = !!data.store && formMode === 'edit';

  return (
    // The settings of the block show in the sidebar when it is selected.
    <EditorBoundary
      onPress={() => {
        if (!selected) onSelectBlock?.();
      }}
    >
      <div className="flex flex-col gap-6">
        {hasData && (
          <ToggleButtonGroup
            className="self-start"
            aria-label={t('formBlock.builder.mode')}
            selectionMode="single"
            disallowEmptySelection
            selectedKeys={[mode]}
            onSelectionChange={(keys) => setMode([...keys][0] as Mode)}
          >
            <ToggleButton id="form">{t('formBlock.builder.form')}</ToggleButton>
            <ToggleButton id="data">{t('formBlock.builder.data')}</ToggleButton>
          </ToggleButtonGroup>
        )}
        {hasData && mode === 'data' ? (
          <StoredData path={path} blockId={block} />
        ) : (
          <>
            <FormHeading data={data} />
            <FormBuilder
              schema={schema}
              onChange={(next: FormSchema) =>
                setBlock({ ...data, schema: next })
              }
            />
            {data.captcha && (
              <p className="m-0 text-sm text-quanta-pigeon">
                {t('formBlock.builder.captcha')}
              </p>
            )}
            <div inert className="block-schemaForm__buttons">
              <Button variant="primary" accent>
                {data.submit_label || t('formBlock.settings.submit')}
              </Button>
              {data.show_cancel && (
                <Button variant="neutral">
                  {data.cancel_label || t('formBlock.settings.cancel')}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </EditorBoundary>
  );
}
