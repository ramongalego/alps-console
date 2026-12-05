import { DeviceList } from './devices/DeviceList';
import { useTenant } from './tenant/tenantContext';

export function Console() {
  const { tenantId } = useTenant();

  return (
    <main key={tenantId} className="p-6">
      <DeviceList />
    </main>
  );
}
