/**
 * Vitest setup file.
 *
 * Node v25 exposes a native (stub) localStorage on globalThis in worker
 * threads that does not implement the full Storage API (.clear() is absent
 * when no --localstorage-file path is provided).  Vitest's jsdom environment
 * calls populateGlobal(), which skips keys that already exist on the node
 * global unless they are in its explicit allow-list — and localStorage is not
 * in that list.  As a result the broken Node stub survives into test code.
 *
 * This file replaces localStorage / sessionStorage with proper in-memory
 * implementations before any test module is imported.
 */

function makeStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    key(index: number): string | null {
      return [...store.keys()][index] ?? null;
    },
    getItem(key: string): string | null {
      return store.has(key) ? (store.get(key) as string) : null;
    },
    setItem(key: string, value: string): void {
      store.set(key, String(value));
    },
    removeItem(key: string): void {
      store.delete(key);
    },
    clear(): void {
      store.clear();
    },
  };
}

// Only patch when the native implementation is broken (no .clear method).
if (typeof localStorage === 'undefined' || typeof localStorage.clear !== 'function') {
  Object.defineProperty(globalThis, 'localStorage', {
    value: makeStorage(),
    writable: true,
    configurable: true,
  });
}
if (typeof sessionStorage === 'undefined' || typeof sessionStorage.clear !== 'function') {
  Object.defineProperty(globalThis, 'sessionStorage', {
    value: makeStorage(),
    writable: true,
    configurable: true,
  });
}
