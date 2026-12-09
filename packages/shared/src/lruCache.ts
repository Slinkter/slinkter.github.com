/** Caché de tamaño fijo que descarta lo usado hace más tiempo. */
export interface LruCache<K, V> {
  get: (key: K) => V | undefined;
  set: (key: K, value: V) => void;
  has: (key: K) => boolean;
  delete: (key: K) => boolean;
  clear: () => void;
  readonly size: number;
}

interface CacheEntry<V> {
  value: V;
  expiresAt: number | null;
}

/**
 * Caché LRU (Least Recently Used) real con operaciones O(1) usando `Map`.
 * Cada lectura válida promueve la entrada al final del `Map` (más reciente).
 */
export function createLruCache<K, V>(maxSize: number, ttlMs?: number): LruCache<K, V> {
  if (maxSize < 1) {
    throw new RangeError("maxSize debe ser mayor o igual a 1");
  }

  const store = new Map<K, CacheEntry<V>>();

  const isExpired = (entry: CacheEntry<V>): boolean =>
    entry.expiresAt !== null && Date.now() > entry.expiresAt;

  return {
    get(key) {
      const entry = store.get(key);
      if (!entry) return undefined;

      if (isExpired(entry)) {
        store.delete(key);
        return undefined;
      }

      // Promoción LRU real: mover al final del Map
      store.delete(key);
      store.set(key, entry);
      return entry.value;
    },

    set(key, value) {
      if (store.has(key)) {
        store.delete(key);
      } else if (store.size >= maxSize) {
        const oldestKey = store.keys().next().value;
        if (oldestKey !== undefined) {
          store.delete(oldestKey);
        }
      }

      store.set(key, {
        value,
        expiresAt: ttlMs !== undefined ? Date.now() + ttlMs : null,
      });
    },

    has(key) {
      const entry = store.get(key);
      if (!entry) return false;
      if (isExpired(entry)) {
        store.delete(key);
        return false;
      }
      return true;
    },

    delete(key) {
      return store.delete(key);
    },

    clear() {
      store.clear();
    },

    get size() {
      return store.size;
    },
  };
}
