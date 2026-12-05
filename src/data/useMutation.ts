import { useState } from 'react';
import { request } from '../api/client';

export type UseMutationOptions<TVars> = {
  variables?: TVars;
  throwError?: boolean;
};

export type UseMutationResult<TData, TVars> = {
  loading: boolean;
  errors: string[];
  mutateData: (variables?: TVars, replace?: boolean) => Promise<TData | undefined>;
};

export function useMutation<TData, TVars extends object = object>(
  query: string,
  { variables, throwError = false }: UseMutationOptions<TVars> = {},
): UseMutationResult<TData, TVars> {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const mutateData = async (nextVariables?: TVars, replace = false) => {
    const merged = replace
      ? (nextVariables ?? ({} as TVars))
      : { ...variables, ...nextVariables };

    setLoading(true);
    setErrors([]);
    const result = await request<TData>(query, merged);
    setLoading(false);

    if (result.errors.length === 0) return result.data;

    setErrors(result.errors);
    if (throwError) throw new Error(result.errors.join('\n'));
    return undefined;
  };

  return { loading, errors, mutateData };
}
