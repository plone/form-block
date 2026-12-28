/** What the Plone client throws when the backend answers with an error. */
interface ClientError {
  status?: unknown;
  data?: unknown;
}

/** The backend's error, with its status and body, for the browser. */
export const errorResponse = (error: unknown): Response => {
  const { status, data } = (error ?? {}) as ClientError;
  const code = Number(status);
  return Response.json(data ?? {}, {
    status: code >= 400 && code < 600 ? code : 502,
  });
};

export const methodNotAllowed = (allow: string): Response =>
  Response.json(
    { message: 'Method not allowed' },
    { status: 405, headers: { Allow: allow } },
  );

export const badRequest = (message: string): Response =>
  Response.json({ message }, { status: 400 });
