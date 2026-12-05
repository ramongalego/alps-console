import { useQuery, type UseQueryOptions, type UseQueryResult } from '../data/useQuery';
import { useTenant, withTenant, type WithTenant } from './tenantContext';

export function useTenantQuery<TData, TVars extends object = object>(
  query: string,
  options: UseQueryOptions<TVars> = {},
): UseQueryResult<TData, TVars> {
  const { tenantId } = useTenant();

  const result = useQuery<TData, WithTenant<TVars>>(query, {
    ...options,
    variables: withTenant(options.variables, tenantId),
  });

  return {
    ...result,
    refetch: (variables, replace) => result.refetch(withTenant(variables, tenantId), replace),
  };
}
