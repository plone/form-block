import type {
  ActionFunctionArgs,
  LoaderFunctionArgs,
  RouterContextProvider,
} from 'react-router';
import { ploneClientContext } from '@plone/react-router/context';
import { flattenToAppURL } from '@plone/helpers';
import {
  badRequest,
  errorResponse,
  methodNotAllowed,
} from '../helpers/shared/responses';

type Args =
  | LoaderFunctionArgs<RouterContextProvider>
  | ActionFunctionArgs<RouterContextProvider>;

const target = ({ params, request }: Args) => ({
  path: `/${params['*'] || ''}`,
  blockId: new URL(request.url).searchParams.get('block_id') ?? '',
});

/** `GET /@form-block-data/<content path>?block_id=…`: the stored answers. */
export async function loader(args: LoaderFunctionArgs<RouterContextProvider>) {
  const { path, blockId } = target(args);
  if (!blockId) return badRequest('Expected a "block_id"');
  try {
    const { data } = await args.context
      .get(ploneClientContext)
      .getStoredFormData({ path, blockId });
    return Response.json(flattenToAppURL(data ?? {}));
  } catch (error) {
    return errorResponse(error);
  }
}

/**
 * `DELETE /@form-block-data/<content path>?block_id=…`: deletes them.
 *
 * It needs a block id: without one, the backend deletes the answers of every
 * form of the content.
 */
export async function action(args: ActionFunctionArgs<RouterContextProvider>) {
  if (args.request.method !== 'DELETE') return methodNotAllowed('GET, DELETE');
  const { path, blockId } = target(args);
  if (!blockId) return badRequest('Expected a "block_id"');
  try {
    await args.context
      .get(ploneClientContext)
      .clearStoredFormData({ path, blockId });
    return new Response(null, { status: 204 });
  } catch (error) {
    return errorResponse(error);
  }
}
