import { useMutation, type UseMutationOptions, type UseMutationResult } from '../data/useMutation';
import { useTenant, withTenant, type WithTenant } from './tenantContext';

export function useTenantMutation<TData, TVars extends object = object>(
  query: string,
  options: UseMutationOptions<TVars> = {},
): UseMutationResult<TData, TVars> {
  const { tenantId } = useTenant();

  const result = useMutation<TData, WithTenant<TVars>>(query, {
    ...options,
    variables: withTenant(options.variables, tenantId),
  });

  return {
    ...result,
    mutateData: (variables, replace) =>
      result.mutateData(withTenant(variables, tenantId), replace),
  };
}
