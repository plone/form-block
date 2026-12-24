import { apiRequest } from '@plone/client';
import type PloneClient from '@plone/client';
import type { RequestResponse } from '@plone/client';
import type { FormValues } from '@plone/form-block';
import type { StoredFormItem } from '@plone/form-block/editor';

/** What a form submits, as `@schemaform-data` takes it. */
export interface Submission {
  block_id: string;
  data: FormValues;
  captcha?: { provider?: string; props: object; token?: string };
}

/** What `@form-data` answers. */
export interface StoredData {
  items?: StoredFormItem[];
  items_total?: number;
  expired_total?: number;
}

/** The URL of an endpoint in the context of some content. */
const endpoint = (path: string, name: string) =>
  `${path.replace(/\/+$/, '')}/${name}`;

/** `POST <path>/@schemaform-data`: submits a form. */
export async function submitSchemaForm(
  this: PloneClient,
  { path, submission }: { path: string; submission: Submission },
): Promise<RequestResponse<unknown>> {
  return apiRequest('post', endpoint(path, '@schemaform-data'), {
    config: this.config,
    data: submission,
  });
}

/** `GET <path>/@form-data`: the stored answers of a form. */
export async function getStoredFormData(
  this: PloneClient,
  { path, blockId }: { path: string; blockId: string },
): Promise<RequestResponse<StoredData>> {
  return apiRequest('get', endpoint(path, '@form-data'), {
    config: this.config,
    params: { block_id: blockId },
  });
}

/** `DELETE <path>/@form-data-clear`: deletes the stored answers of a form. */
export async function clearStoredFormData(
  this: PloneClient,
  { path, blockId }: { path: string; blockId: string },
): Promise<RequestResponse<unknown>> {
  return apiRequest('delete', endpoint(path, '@form-data-clear'), {
    config: this.config,
    data: { block_id: blockId },
  });
}

export const clientEndpoints = {
  submitSchemaForm,
  getStoredFormData,
  clearStoredFormData,
};

declare module '@plone/client' {
  interface PloneClientExtensions {
    submitSchemaForm: typeof submitSchemaForm;
    getStoredFormData: typeof getStoredFormData;
    clearStoredFormData: typeof clearStoredFormData;
  }
}
