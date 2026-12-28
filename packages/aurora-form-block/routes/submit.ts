import type { ActionFunctionArgs, RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/react-router/context';
import type { Submission } from '../client';
import {
  badRequest,
  errorResponse,
  methodNotAllowed,
} from '../helpers/shared/responses';

/**
 * `POST /@form-block-submit/<content path>`: submits a form of that content to
 * the `@schemaform-data` endpoint of `plone.formblock`, and passes its errors on.
 */
export async function action({
  params,
  request,
  context,
}: ActionFunctionArgs<RouterContextProvider>) {
  if (request.method !== 'POST') return methodNotAllowed('POST');
  const submission = (await request
    .json()
    .catch(() => null)) as Submission | null;
  if (typeof submission?.block_id !== 'string') {
    return badRequest('Expected a "block_id"');
  }
  try {
    const { data } = await context.get(ploneClientContext).submitSchemaForm({
      path: `/${params['*'] || ''}`,
      submission,
    });
    return Response.json(data ?? {});
  } catch (error) {
    return errorResponse(error);
  }
}
