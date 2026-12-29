/**
 * Storage adapter with a graceful, in-memory fallback.
 *
 * Browsers block localStorage inside sandboxed frames and in private modes, so
 * the app must still work when persistence is unavailable. Every write is
 * guarded and the UI can tell the person whether their account will survive a
 * page reload (`isPersistent`).
 */

type Driver = {
  get: (key: string) => string | null;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
};

const memory = new Map<string, string>();

const memoryDriver: Driver = {
  get: (key) => (memory.has(key) ? (memory.get(key) as string) : null),
  set: (key, value) => {
    memory.set(key, value);
  },
  remove: (key) => {
    memory.delete(key);
  },
};

function createWebDriver(): Driver | null {
  try {
    const store = window.localStorage;
    const probe = '__skillbridge_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return {
      get: (key) => store.getItem(key),
      set: (key, value) => store.setItem(key, value),
      remove: (key) => store.removeItem(key),
    };
  } catch {
    return null;
  }
}

const localDriver = typeof window !== 'undefined' ? createWebDriver() : null;

const durable = localDriver ?? memoryDriver;

export const storage = {
  /** True when accounts and progress will survive a reload on this device. */
  isPersistent: localDriver !== null,

  get(key: string): string | null {
    return durable.get(key);
  },

  set(key: string, value: string): void {
    try {
      durable.set(key, value);
    } catch {
      // Quota or blocked storage — keep the session alive in memory instead.
      memoryDriver.set(key, value);
    }
  },

  remove(key: string): void {
    durable.remove(key);
    memoryDriver.remove(key);
  },

  /** Parses JSON without throwing — returns the fallback on corrupt data. */
  readJson<T>(key: string, fallback: T): T {
    const raw = storage.get(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },

  writeJson<T>(key: string, value: T): void {
    try {
      storage.set(key, JSON.stringify(value));
    } catch {
      // Nothing else to do: the in-memory copy already holds the latest value.
    }
  },
};

export const STORAGE_KEYS = {
  /** Cached copy of a signed-in learner's workspace snapshot. */
  statePrefix: 'skillbridge.state.v2.',
} as const;

export function stateKeyFor(accountId: string): string {
  return `${STORAGE_KEYS.statePrefix}${accountId}`;
}
