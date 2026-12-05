import { createContext, useContext } from 'react';

export const TENANTS = ['tenant-alpha', 'tenant-beta'] as const;

export type TenantId = (typeof TENANTS)[number];

type TenantContextValue = {
  tenantId: TenantId;
  switchTenant: (tenantId: TenantId) => void;
};

export const TenantContext = createContext<TenantContextValue | null>(null);

export function useTenant(): TenantContextValue {
  const value = useContext(TenantContext);
  if (!value) throw new Error('useTenant must be used inside a TenantProvider');
  return value;
}

export type WithTenant<TVars> = TVars & { tenantId: TenantId };

export function withTenant<TVars>(variables: TVars | undefined, tenantId: TenantId) {
  return { ...variables, tenantId } as WithTenant<TVars>;
}
