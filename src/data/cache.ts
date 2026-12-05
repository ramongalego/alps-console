import { request } from '../api/client';

export const CACHE_TTL_MS = 30_000;

export type CacheEntry = {
  data: unknown;
  errors: string[];
  loading: boolean;
  fetchedAt: number;
  queryKey: string | undefined;
  query: string;
  variables: object;
};

type InFlightRequest = {
  promise: Promise<void>;
  controller: AbortController;
};

const EMPTY_ENTRY: CacheEntry = {
  data: undefined,
  errors: [],
  loading: false,
  fetchedAt: 0,
  queryKey: undefined,
  query: '',
  variables: {},
};

const entries = new Map<string, CacheEntry>();
const inFlight = new Map<string, InFlightRequest>();
const listeners = new Map<string, Set<() => void>>();

export function cacheKey(query: string, variables: object = {}): string {
  const sortedVariables = Object.fromEntries(
    Object.entries(variables).sort(([a], [b]) => a.localeCompare(b)),
  );
  return JSON.stringify([query, sortedVariables]);
}

export function getEntry(key: string): CacheEntry | undefined {
  return entries.get(key);
}

export function subscribe(key: string, listener: () => void): () => void {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key)!.add(listener);
  return () => listeners.get(key)?.delete(listener);
}

function notify(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function setEntry(key: string, changes: Partial<CacheEntry>) {
  const current = entries.get(key) ?? EMPTY_ENTRY;
  entries.set(key, { ...current, ...changes });
  notify(key);
}

type FetchOptions = {
  queryKey?: string;
  force?: boolean;
};

export function fetchQuery<TData>(
  query: string,
  variables: object = {},
  { queryKey, force = false }: FetchOptions = {},
): Promise<void> {
  const key = cacheKey(query, variables);

  const pending = inFlight.get(key);
  if (pending && !force) return pending.promise;
  pending?.controller.abort();

  const entry = entries.get(key);
  const isFresh =
    entry !== undefined &&
    entry.errors.length === 0 &&
    Date.now() - entry.fetchedAt < CACHE_TTL_MS;
  if (isFresh && !force) return Promise.resolve();

  const controller = new AbortController();
  setEntry(key, { loading: true, queryKey, query, variables });

  const promise = request<TData>(query, variables, controller.signal)
    .then(({ data, errors }) => {
      if (controller.signal.aborted) return;
      setEntry(key, { data, errors, loading: false, fetchedAt: Date.now() });
    })
    .catch((error) => {
      if (!controller.signal.aborted) throw error;
    })
    .finally(() => {
      if (inFlight.get(key)?.controller === controller) inFlight.delete(key);
    });

  inFlight.set(key, { promise, controller });
  return promise;
}

export function resetQuery(key: string) {
  inFlight.get(key)?.controller.abort();
  inFlight.delete(key);
  if (entries.has(key)) setEntry(key, EMPTY_ENTRY);
}

export function resetQueries(queryKey: string) {
  for (const [key, entry] of entries) {
    if (entry.queryKey === queryKey) resetQuery(key);
  }
}

export function updateQueryData(queryKey: string, updater: (data: unknown) => unknown) {
  for (const [key, entry] of entries) {
    if (entry.queryKey === queryKey && entry.data !== undefined) {
      setEntry(key, { data: updater(entry.data) });
    }
  }
}

export function invalidateQueries(queryKey: string) {
  for (const [key, entry] of entries) {
    if (entry.queryKey !== queryKey) continue;

    const isOnScreen = (listeners.get(key)?.size ?? 0) > 0;
    if (isOnScreen) fetchQuery(entry.query, entry.variables, { queryKey, force: true });
    else setEntry(key, { fetchedAt: 0 });
  }
}

export function clearCache() {
  inFlight.forEach(({ controller }) => controller.abort());
  inFlight.clear();

  const keys = [...entries.keys()];
  entries.clear();
  keys.forEach(notify);
}
