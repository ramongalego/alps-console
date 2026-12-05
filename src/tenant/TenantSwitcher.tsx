import { TENANTS, useTenant, type TenantId } from './tenantContext';

export function TenantSwitcher() {
  const { tenantId, setTenantId } = useTenant();

  return (
    <label>
      Tenant{' '}
      <select
        value={tenantId}
        onChange={(event) => setTenantId(event.target.value as TenantId)}
      >
        {TENANTS.map((tenant) => (
          <option key={tenant} value={tenant}>
            {tenant}
          </option>
        ))}
      </select>
    </label>
  );
}
