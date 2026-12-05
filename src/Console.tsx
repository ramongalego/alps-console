import { useState } from 'react';
import { DeviceDetail } from './devices/DeviceDetail';
import { DeviceHistory } from './devices/DeviceHistory';
import { DeviceList } from './devices/DeviceList';
import { useTenant } from './tenant/tenantContext';

export function Console() {
  const { tenantId } = useTenant();

  return <TenantConsole key={tenantId} />;
}

function TenantConsole() {
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);

  return (
    <main className="grid grid-cols-[3fr_2fr] gap-8 p-6">
      <DeviceList selectedDeviceId={selectedDeviceId} onSelect={setSelectedDeviceId} />

      {selectedDeviceId ? (
        <aside key={selectedDeviceId} className="space-y-8">
          <DeviceDetail deviceId={selectedDeviceId} />
          <DeviceHistory deviceId={selectedDeviceId} />
        </aside>
      ) : (
        <p className="text-sm text-gray-500">Select a device to see its details.</p>
      )}
    </main>
  );
}
