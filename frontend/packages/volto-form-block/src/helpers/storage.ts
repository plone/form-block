const DRAFTS_KEY = 'formBlocks';
const ERRORS_KEY = 'formBlocksError';

const readMap = (key: string): Record<string, unknown> => {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '{}') ?? {};
  } catch {
    return {};
  }
};

/**
 * Forget the saved draft and the stored error of one form block after a
 * successful submit. Each map is written back to its own key; the entries of
 * all other form blocks stay untouched.
 */
export const clearStoredFormState = (id: string): void => {
  [ERRORS_KEY, DRAFTS_KEY].forEach((key) => {
    const map = readMap(key);
    delete map[id];
    localStorage.setItem(key, JSON.stringify(map));
  });
};
