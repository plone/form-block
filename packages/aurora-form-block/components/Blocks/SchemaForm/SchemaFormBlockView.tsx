import type { FormBlockData } from '@plone/form-block';
import type { FormLocation } from '../../../helpers/submission/locateForms';
import { PublishedForm } from '../../PublishedForm/PublishedForm';

interface SchemaFormBlockViewProps {
  data: FormBlockData & { location?: FormLocation };
}

/** The published form block. A form without fields shows nothing. */
export default function SchemaFormBlockView({
  data,
}: SchemaFormBlockViewProps) {
  if (!Object.keys(data.schema?.properties ?? {}).length) return null;
  return (
    <div className="block-schemaForm__container">
      <PublishedForm data={data} location={data.location} />
    </div>
  );
}
