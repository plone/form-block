const DRAFTS_KEY = 'formBlocks';
const ERRORS_KEY = 'formBlocksError';

const readMap = (key: string): Record<string, unknown> => {
  try {
    const map = JSON.parse(localStorage.getItem(key) ?? '{}');
    return map && typeof map === 'object' ? map : {};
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

/** The saved draft of a form, or an empty one. */
export const getDraft = (id: string): Record<string, unknown> => {
  const draft = readMap(DRAFTS_KEY)[id];
  return draft && typeof draft === 'object'
    ? (draft as Record<string, unknown>)
    : {};
};

/**
 * Save the draft of a form. Its captcha is left out: an answer or a token is
 * good for one visit only. Returns whether the browser could save it.
 */
export const saveDraft = (
  id: string,
  values: Record<string, unknown>,
): boolean => {
  const draft = { ...values };
  delete draft.captchaWidget;
  delete draft.captchaToken;
  try {
    localStorage.setItem(
      DRAFTS_KEY,
      JSON.stringify({ ...readMap(DRAFTS_KEY), [id]: draft }),
    );
    return true;
  } catch {
    // The storage is full, for example with a large file, or not allowed.
    return false;
  }
};

/** Whether the last submission of a form failed. */
export const hasStoredError = (id: string): boolean =>
  readMap(ERRORS_KEY)[id] === 'error';

/** Remember that the submission of a form failed. */
export const storeError = (id: string): void => {
  localStorage.setItem(
    ERRORS_KEY,
    JSON.stringify({ ...readMap(ERRORS_KEY), [id]: 'error' }),
  );
};
