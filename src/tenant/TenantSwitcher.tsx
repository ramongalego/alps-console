import { TENANTS, useTenant, type TenantId } from './tenantContext';

export function TenantSwitcher() {
  const { tenantId, switchTenant } = useTenant();

  return (
    <label className="text-sm">
      Tenant{' '}
      <select
        className="rounded border px-2 py-1"
        value={tenantId}
        onChange={(event) => switchTenant(event.target.value as TenantId)}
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
