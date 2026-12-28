import type { LoaderFunctionArgs, RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/react-router/context';

/**
 * `GET /@form-block-export/<content path>?block_id=…`: the stored answers as a
 * CSV file, streamed from the `@form-data-export` endpoint of `plone.formblock`
 * with the credentials of the request.
 */
export async function loader({
  params,
  request,
  context,
}: LoaderFunctionArgs<RouterContextProvider>) {
  const { config } = context.get(ploneClientContext);
  const path = `/${params['*'] || ''}`.replace(/\/+$/, '');
  const blockId = new URL(request.url).searchParams.get('block_id') ?? '';
  const upstream = await fetch(
    `${config.apiPath}${path}/@form-data-export?${new URLSearchParams({ block_id: blockId })}`,
    {
      headers: {
        Accept: 'application/json',
        ...(config.token ? { Authorization: `Bearer ${config.token}` } : {}),
      },
      signal: request.signal,
    },
  );
  if (!upstream.ok) {
    await upstream.body?.cancel();
    return new Response(null, { status: upstream.status });
  }
  const name = path.split('/').pop() || 'form';
  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename*=UTF-8''export-${encodeURIComponent(name)}.csv`,
      'Cache-Control': 'private, no-store',
    },
  });
}
