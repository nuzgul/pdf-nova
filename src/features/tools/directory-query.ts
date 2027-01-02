import { useSyncExternalStore } from 'react';

/**
 * What is typed in the top search field while the tools directory is open: the field writes it, the directory
 * filters its cards with it (one search bar for the page instead of two).
 */
let query = '';
const listeners = new Set<() => void>();

export function setDirectoryQuery(value: string) {
  if (value === query) return;
  query = value;
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function useDirectoryQuery(): string {
  return useSyncExternalStore(
    subscribe,
    () => query,
    () => '',
  );
}
