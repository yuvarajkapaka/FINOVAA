import { useSyncExternalStore } from 'react';

// True while the screen matches a CSS media query, e.g. useMedia('(max-width: 639px)').
export function useMedia(query) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
