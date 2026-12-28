import type { Content } from '@plone/types';

/** Where a published form is, to submit it. */
export interface FormLocation {
  /** The id of the block. */
  blockId: string;
  /** The path of the content that holds the block. */
  path: string;
}

const visit = (value: unknown, path: string, key = ''): void => {
  if (Array.isArray(value)) {
    value.forEach((item) => visit(item, path));
    return;
  }
  if (!value || typeof value !== 'object') return;
  const node = value as Record<string, unknown>;
  if (node['@type'] === 'schemaForm') {
    const blockId = typeof node.id === 'string' ? node.id : key;
    node.location = { blockId, path } satisfies FormLocation;
    return;
  }
  Object.entries(node).forEach(([name, child]) => visit(child, path, name));
};

/**
 * Tells each form of the content its block id and its path.
 *
 * Aurora gives the view of a block its data only, and the backend needs both
 * to find the form that a visitor submits. Registered as a
 * `rootContentSubRequest` utility.
 */
export async function locateForms({
  content,
  request,
}: {
  content: Content;
  request: Request;
}): Promise<void> {
  // The CMS UI views (`@@edit`, `@@add`, ...) share this content with their
  // forms, which would save the location.
  const { pathname } = new URL(request.url);
  if (pathname.split('/').some((segment) => segment.startsWith('@@'))) return;
  visit(content?.blocks, content?.['@id'] ?? '/');
}
