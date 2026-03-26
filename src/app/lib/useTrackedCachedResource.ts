/**
 * Breadcrumbs: src > app > lib > use tracked cached resource
 * Purpose: Load GET-backed page data with one shared stale-while-refresh pattern and coordinated activity tracking.
 * Public contract: Exports a generic hook for page reads that need cached data, refresh state, and user feedback.
 */
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import { getCurrentActorScope, setCurrentActorScope } from "./activitySession";
import {
  finishTrackedActivity,
  startTrackedActivity,
  updateTrackedActivity,
} from "./activityStore";
import { DEFAULT_READ_CACHE_TTL_MS, getReadCacheEntry, setReadCacheEntry } from "./requestCache";
import type { ActivityScenario } from "./activityTypes";

type RefreshOptions = {
  preserveData?: boolean;
};

type UseTrackedCachedResourceOptions<T> = {
  cacheKey: string;
  scenario: ActivityScenario;
  label: string;
  load: () => Promise<T>;
  deps?: readonly unknown[];
  enabled?: boolean;
  actorScope?: string | null;
  ttlMs?: number;
  initialData?: T;
  cache?: boolean;
  resolveActorScope?: (data: T) => string | null | undefined;
  onLoaded?: (data: T) => void;
};

type UseTrackedCachedResourceResult<T> = {
  data: T | undefined;
  setData: Dispatch<SetStateAction<T | undefined>>;
  errorMessage: string;
  setErrorMessage: Dispatch<SetStateAction<string>>;
  isLoading: boolean;
  isRefreshing: boolean;
  hasData: boolean;
  hasLoaded: boolean;
  isShowingCachedData: boolean;
  refresh: (options?: RefreshOptions) => Promise<T | undefined>;
};

export function useTrackedCachedResource<T>({
  cacheKey,
  scenario,
  label,
  load,
  deps = [],
  enabled = true,
  actorScope,
  ttlMs = DEFAULT_READ_CACHE_TTL_MS,
  initialData,
  cache = true,
  resolveActorScope,
  onLoaded,
}: UseTrackedCachedResourceOptions<T>): UseTrackedCachedResourceResult<T> {
  // Synchronously resolve from the pre-seeded cache so the very first render
  // already has data when App.tsx populated the cache during splash startup.
  // Without this, Layout shows a "Loading access policy..." screen for one
  // render frame before the useEffect cache-check kicks in.
  const initCacheHit = cache
    ? getReadCacheEntry<T>(actorScope ?? getCurrentActorScope(), cacheKey)
    : null;
  const resolvedInit = initialData ?? initCacheHit?.value;

  const [data, setData] = useState<T | undefined>(resolvedInit);
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(resolvedInit === undefined);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(resolvedInit !== undefined);
  const [isShowingCachedData, setIsShowingCachedData] = useState(false);

  const loadRef = useRef(load);
  const resolveActorScopeRef = useRef(resolveActorScope);
  const onLoadedRef = useRef(onLoaded);
  const dataRef = useRef(data);
  const requestSequenceRef = useRef(0);

  loadRef.current = load;
  resolveActorScopeRef.current = resolveActorScope;
  onLoadedRef.current = onLoaded;
  dataRef.current = data;

  const refresh = useCallback(
    async (options?: RefreshOptions) => {
      if (!enabled) {
        return undefined;
      }

      const effectiveActorScope = actorScope ?? getCurrentActorScope();

      const requestId = requestSequenceRef.current + 1;
      requestSequenceRef.current = requestId;

      const currentData = dataRef.current;
      const cachedEntry = cache
        ? getReadCacheEntry<T>(effectiveActorScope, cacheKey)
        : null;
      const hasVisibleData = currentData !== undefined || cachedEntry !== null;
      const preserveVisibleData = options?.preserveData !== false;
      const shouldShowCachedData = preserveVisibleData && hasVisibleData;

      if (cachedEntry) {
        setData(cachedEntry.value);
        setHasLoaded(true);
      }

      setErrorMessage("");
      setIsShowingCachedData(shouldShowCachedData);
      setIsRefreshing(shouldShowCachedData);
      setIsLoading(!shouldShowCachedData);

      const activityId = startTrackedActivity({
        kind: shouldShowCachedData ? "refresh" : "page-load",
        scenario,
        label,
        cacheKey,
        staleVisible: shouldShowCachedData,
      });

      if (cachedEntry && Date.now() - cachedEntry.updatedAt > ttlMs) {
        updateTrackedActivity(activityId, {
          staleVisible: true,
        });
      }

      try {
        const result = await loadRef.current();
        if (requestSequenceRef.current !== requestId) {
          return result;
        }

        const resolvedActorScope = resolveActorScopeRef.current?.(result);
        if (resolvedActorScope) {
          setCurrentActorScope(resolvedActorScope);
        }

        if (cache) {
          setReadCacheEntry(
            resolvedActorScope ?? effectiveActorScope,
            cacheKey,
            result,
          );
        }

        setData(result);
        setErrorMessage("");
        setHasLoaded(true);
        setIsShowingCachedData(false);
        onLoadedRef.current?.(result);
        return result;
      } catch (error) {
        if (requestSequenceRef.current === requestId) {
          setErrorMessage(
            error instanceof Error ? error.message : `Unable to load ${label.toLowerCase()}.`,
          );
          setHasLoaded(true);
        }
        return undefined;
      } finally {
        finishTrackedActivity(activityId);
        if (requestSequenceRef.current === requestId) {
          setIsLoading(false);
          setIsRefreshing(false);
          setIsShowingCachedData(false);
        }
      }
    },
    [actorScope, cache, cacheKey, enabled, label, scenario, ttlMs],
  );

  useEffect(() => {
    void refresh();
  }, [refresh, ...deps]);

  return {
    data,
    setData,
    errorMessage,
    setErrorMessage,
    isLoading,
    isRefreshing,
    hasData: data !== undefined,
    hasLoaded,
    isShowingCachedData,
    refresh,
  };
}
