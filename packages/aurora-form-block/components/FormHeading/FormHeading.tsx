import type { FormBlockData } from '@plone/form-block';

/** The title and the description of a form. */
export function FormHeading({ data }: { data: FormBlockData }) {
  if (!data.title && !data.description) return null;
  return (
    <div className="block-schemaForm__heading">
      {data.title && <h2>{data.title}</h2>}
      {data.description && <p>{data.description}</p>}
    </div>
  );
}
