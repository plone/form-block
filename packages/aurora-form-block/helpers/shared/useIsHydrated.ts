import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/**
 * Whether React runs in the browser already: `false` on the server, and in the
 * first render in the browser, which has to give the same HTML.
 */
export const useIsHydrated = (): boolean =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
