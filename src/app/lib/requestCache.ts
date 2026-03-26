/**
 * Breadcrumbs: src > app > lib > request cache
 * Purpose: Provide a small tab-local read cache for stale-while-refresh page data.
 * Public contract: Exports read-cache helpers keyed by actor identity plus a logical resource key.
 */
import { normalizeActorScope } from "./activitySession";

export const DEFAULT_READ_CACHE_TTL_MS = 30_000;

type ReadCacheEntry<T> = {
  value: T;
  updatedAt: number;
};

const readCache = new Map<string, ReadCacheEntry<unknown>>();

export function getReadCacheEntry<T>(
  actorScope: string | null | undefined,
  cacheKey: string,
): ReadCacheEntry<T> | null {
  sweepExpiredEntries();
  return (readCache.get(buildScopedCacheKey(actorScope, cacheKey)) as ReadCacheEntry<T> | undefined) ?? null;
}

export function setReadCacheEntry<T>(
  actorScope: string | null | undefined,
  cacheKey: string,
  value: T,
) {
  sweepExpiredEntries();
  readCache.set(buildScopedCacheKey(actorScope, cacheKey), {
    value,
    updatedAt: Date.now(),
  });
}

export function invalidateReadCache(cacheKeyPrefixes: string[]) {
  if (cacheKeyPrefixes.length === 0) {
    return;
  }

  for (const scopedKey of readCache.keys()) {
    const cacheKey = scopedKey.split("::", 2)[1] ?? "";
    if (cacheKeyPrefixes.some((prefix) => cacheKey.startsWith(prefix))) {
      readCache.delete(scopedKey);
    }
  }
}

export function buildScopedCacheKey(
  actorScope: string | null | undefined,
  cacheKey: string,
) {
  return `${normalizeActorScope(actorScope)}::${cacheKey}`;
}

function sweepExpiredEntries() {
  const cutoff = Date.now() - DEFAULT_READ_CACHE_TTL_MS * 4;
  for (const [key, entry] of readCache.entries()) {
    if (entry.updatedAt < cutoff) {
      readCache.delete(key);
    }
  }
}
