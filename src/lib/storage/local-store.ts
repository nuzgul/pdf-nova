/**
 * A tiny localStorage-backed store for per-viewer conveniences (preferences,
 * recently used tools). Never used for documents or anything that must persist
 * reliably: storage can be unavailable (private mode, blocked site data), in
 * which case reads return the fallback and writes are dropped.
 *
 * Cross-tab changes are picked up via the `storage` event. Read it in React
 * with `useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot)`.
 */
export function createLocalStore<T>(key: string, parse: (raw: unknown) => T, fallback: T) {
  const listeners = new Set<() => void>();
  let cachedRaw: string | null | undefined;
  let cachedValue: T = fallback;

  function read(): T {
    let raw: string | null = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch {
      raw = null;
    }
    if (raw === cachedRaw) return cachedValue;
    cachedRaw = raw;
    try {
      cachedValue = raw === null ? fallback : parse(JSON.parse(raw));
    } catch {
      cachedValue = fallback;
    }
    return cachedValue;
  }

  function write(value: T | null): void {
    try {
      if (value === null) window.localStorage.removeItem(key);
      else window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage unavailable (private mode, blocked site data): the change is dropped.
    }
    listeners.forEach((l) => l());
  }

  function subscribe(listener: () => void): () => void {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key || e.key === null) listener();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener('storage', onStorage);
    };
  }

  return {
    get: read,
    set: (value: T) => write(value),
    clear: () => write(null),
    subscribe,
    /** The server (and hydration) render always sees the fallback. */
    getServerSnapshot: (): T => fallback,
  };
}
