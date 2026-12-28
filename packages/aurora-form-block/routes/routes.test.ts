import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterContextProvider } from 'react-router';
import { ploneClientContext } from '@plone/react-router/context';
import { action as submit } from './submit';
import { action as clear, loader as data } from './data';
import { loader as exportData } from './export';

const args = (
  request: Request,
  client: Record<string, unknown>,
  splat = 'news/contact',
) => {
  const context = new RouterContextProvider();
  // A stand-in with only the methods the routes call.
  context.set(ploneClientContext, client as never);
  return { request, context, params: { '*': splat } } as never;
};

const URL_ = 'http://localhost/@form-block/news/contact';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('@form-block-submit', () => {
  const post = (body: string, method = 'POST') =>
    new Request(URL_, { method, body });

  it('submits the form in the context of the content', async () => {
    const submitSchemaForm = vi.fn().mockResolvedValue({ data: { data: [] } });
    const submission = { block_id: 'a', data: { name: 'Ada' } };
    const response = await submit(
      args(post(JSON.stringify(submission)), { submitSchemaForm }),
    );
    expect(response.status).toBe(200);
    expect(submitSchemaForm).toHaveBeenCalledWith({
      path: '/news/contact',
      submission,
    });
  });

  it("passes on the backend's error", async () => {
    const submitSchemaForm = vi
      .fn()
      .mockRejectedValue({ status: 400, data: { message: 'Wrong code' } });
    const response = await submit(
      args(post('{"block_id": "a"}'), { submitSchemaForm }),
    );
    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ message: 'Wrong code' });
  });

  it('answers 502 when the backend does not answer', async () => {
    const submitSchemaForm = vi.fn().mockRejectedValue({ status: undefined });
    const response = await submit(
      args(post('{"block_id": "a"}'), { submitSchemaForm }),
    );
    expect(response.status).toBe(502);
  });

  it.each([
    ['not JSON', 'POST', 400],
    ['{}', 'POST', 400],
    ['{"block_id": "a"}', 'PUT', 405],
  ])('refuses %s by %s', async (body, method, status) => {
    const submitSchemaForm = vi.fn();
    const response = await submit(
      args(post(body, method), { submitSchemaForm }),
    );
    expect(response.status).toBe(status);
    expect(submitSchemaForm).not.toHaveBeenCalled();
  });
});

describe('@form-block-data', () => {
  it('answers the stored answers of a form', async () => {
    const getStoredFormData = vi
      .fn()
      .mockResolvedValue({ data: { items: [], items_total: 0 } });
    const response = await data(
      args(new Request(`${URL_}?block_id=a`), { getStoredFormData }),
    );
    expect(getStoredFormData).toHaveBeenCalledWith({
      path: '/news/contact',
      blockId: 'a',
    });
    await expect(response.json()).resolves.toEqual({
      items: [],
      items_total: 0,
    });
  });

  it('deletes the answers of a form', async () => {
    const clearStoredFormData = vi.fn().mockResolvedValue({});
    const response = await clear(
      args(new Request(`${URL_}?block_id=a`, { method: 'DELETE' }), {
        clearStoredFormData,
      }),
    );
    expect(response.status).toBe(204);
    expect(clearStoredFormData).toHaveBeenCalledWith({
      path: '/news/contact',
      blockId: 'a',
    });
  });

  it('never deletes the answers of every form', async () => {
    const clearStoredFormData = vi.fn();
    const response = await clear(
      args(new Request(URL_, { method: 'DELETE' }), { clearStoredFormData }),
    );
    expect(response.status).toBe(400);
    expect(clearStoredFormData).not.toHaveBeenCalled();
  });

  it('deletes only with DELETE', async () => {
    const response = await clear(
      args(new Request(`${URL_}?block_id=a`, { method: 'POST' }), {}),
    );
    expect(response.status).toBe(405);
  });

  it('passes on that the user may not see them', async () => {
    const getStoredFormData = vi.fn().mockRejectedValue({ status: 401 });
    const response = await data(
      args(new Request(`${URL_}?block_id=a`), { getStoredFormData }),
    );
    expect(response.status).toBe(401);
  });
});

describe('@form-block-export', () => {
  const client = {
    config: { apiPath: 'http://backend:8080/Plone', token: 'secret' },
  };

  it('streams the CSV with the credentials of the user', async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response('"Name"\r\n'));
    vi.stubGlobal('fetch', fetchMock);
    const response = await exportData(
      args(new Request(`${URL_}?block_id=a`), client),
    );
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      'http://backend:8080/Plone/news/contact/@form-data-export?block_id=a',
    );
    expect(init.headers.Authorization).toBe('Bearer secret');
    expect(response.headers.get('Content-Disposition')).toBe(
      "attachment; filename*=UTF-8''export-contact.csv",
    );
    await expect(response.text()).resolves.toBe('"Name"\r\n');
  });

  it('passes on a refusal without its body', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<html>', { status: 401 })),
    );
    const response = await exportData(args(new Request(URL_), client));
    expect(response.status).toBe(401);
    await expect(response.text()).resolves.toBe('');
  });
});
