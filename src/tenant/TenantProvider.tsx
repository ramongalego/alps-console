import { useState, type ReactNode } from 'react';
import { clearCache } from '../data/cache';
import { TENANTS, TenantContext, type TenantId } from './tenantContext';

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenantId, setTenantId] = useState<TenantId>(TENANTS[0]);

  const switchTenant = (nextTenantId: TenantId) => {
    if (nextTenantId === tenantId) return;
    clearCache();
    setTenantId(nextTenantId);
  };

  return <TenantContext value={{ tenantId, switchTenant }}>{children}</TenantContext>;
}
