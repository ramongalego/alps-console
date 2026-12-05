import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { cacheKey, fetchQuery, getEntry, resetQueries, resetQuery, subscribe } from './cache';

export type UseQueryOptions<TVars> = {
  variables?: TVars;
  fetchFirst?: boolean;
  queryKey?: string;
};

export type UseQueryResult<TData, TVars> = {
  loading: boolean;
  errors: string[];
  data: TData | undefined;
  refetch: (variables?: TVars, replace?: boolean) => Promise<void>;
  reset: (queryKey?: string) => void;
};

const NO_ERRORS: string[] = [];

export function useQuery<TData, TVars extends object = object>(
  query: string,
  { variables, fetchFirst = false, queryKey }: UseQueryOptions<TVars>,
): UseQueryResult<TData, TVars> {
  const configuredVariables = variables ?? ({} as TVars);
  const configuredKey = cacheKey(query, configuredVariables);

  const [active, setActive] = useState({ configuredKey, variables: configuredVariables });
  if (active.configuredKey !== configuredKey) {
    setActive({ configuredKey, variables: configuredVariables });
  }
  const activeVariables = active.variables;
  const key = cacheKey(query, activeVariables);

  const entry = useSyncExternalStore(
    useCallback((listener: () => void) => subscribe(key, listener), [key]),
    () => getEntry(key),
  );

  useEffect(() => {
    if (fetchFirst) fetchQuery<TData>(query, activeVariables, { queryKey });
  }, [query, activeVariables, queryKey, fetchFirst]);

  const currentData = entry?.data as TData | undefined;
  const loading = entry ? entry.loading : fetchFirst;

  const [previousData, setPreviousData] = useState<TData | undefined>(undefined);
  if (currentData !== undefined && currentData !== previousData) {
    setPreviousData(currentData);
  }
  const showingPreviousData = currentData === undefined && loading;

  const refetch = (nextVariables?: TVars, replace = false) => {
    const merged = replace
      ? (nextVariables ?? ({} as TVars))
      : { ...configuredVariables, ...nextVariables };
    setActive({ configuredKey, variables: merged });
    return fetchQuery<TData>(query, merged, { queryKey, force: true });
  };

  const reset = (keyToReset = queryKey) => {
    if (keyToReset) resetQueries(keyToReset);
    else resetQuery(key);
    setPreviousData(undefined);
  };

  return {
    loading,
    errors: showingPreviousData ? NO_ERRORS : (entry?.errors ?? NO_ERRORS),
    data: showingPreviousData ? previousData : currentData,
    refetch,
    reset,
  };
}
