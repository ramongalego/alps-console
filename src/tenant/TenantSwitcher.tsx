import { TENANTS, useTenant, type TenantId } from './tenantContext';

export function TenantSwitcher() {
  const { tenantId, setTenantId } = useTenant();

  return (
    <label className="text-sm">
      Tenant{' '}
      <select
        className="rounded border px-2 py-1"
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
