import { useState, type ReactNode } from 'react';
import { TENANTS, TenantContext, type TenantId } from './tenantContext';

export function TenantProvider({ children }: { children: ReactNode }) {
  const [tenantId, setTenantId] = useState<TenantId>(TENANTS[0]);

  return <TenantContext value={{ tenantId, setTenantId }}>{children}</TenantContext>;
}
