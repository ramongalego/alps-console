import type { ReactNode } from 'react';
import { DEVICE_DETAIL, type DeviceDetailData, type DeviceDetailVars } from '../api/operations';
import { ErrorList } from '../components/ErrorList';
import { useTenantQuery } from '../tenant/useTenantQuery';
import { DeviceActions } from './DeviceActions';
import { deviceDetailKey } from './queryKeys';

const UNAVAILABLE = 'Unavailable';

export function DeviceDetail({ deviceId }: { deviceId: string }) {
  const { data, loading, errors } = useTenantQuery<DeviceDetailData, DeviceDetailVars>(
    DEVICE_DETAIL,
    {
      variables: { deviceId },
      fetchFirst: true,
      queryKey: deviceDetailKey(deviceId),
    },
  );

  const device = data?.deviceDetail;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">Device detail</h2>
        {loading && <span className="text-sm text-gray-500">Loading…</span>}
      </div>

      {!device && <ErrorList errors={errors} />}

      {!loading && !device && errors.length === 0 && (
        <p className="text-sm">No details found for this device.</p>
      )}

      {device && errors.length > 0 && (
        <div role="status" className="rounded border border-amber-300 bg-amber-50 p-2 text-sm text-amber-900">
          <p>Some fields could not be loaded:</p>
          <ul className="list-disc pl-5">
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {device && <DeviceActions deviceId={deviceId} state={device.state} />}

      {device && (
        <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1 text-sm">
          <Field label="Serial number">{device.serialNumber}</Field>
          <Field label="Model">
            {device.deviceBrandName} {device.deviceModelMarketingName}
          </Field>
          <Field label="IMEIs">
            {device.IMEIs.map((imei) => imei.imei + (imei.isPrimary ? ' (primary)' : '')).join(', ')}
          </Field>
          <Field label="IMSI">{device.imsi ?? UNAVAILABLE}</Field>
          <Field label="Locale">{device.locale}</Field>
          <Field label="State">{device.state.name}</Field>
          <Field label="Policy">{device.policy?.name ?? UNAVAILABLE}</Field>
          <Field label={device.lastCheckin.label}>
            {new Date(device.lastCheckin.date).toLocaleString()}
          </Field>
          <Field label="First enrolled">{new Date(device.firstEnrollAt).toLocaleString()}</Field>
        </dl>
      )}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-gray-500">{label}</dt>
      <dd>{children}</dd>
    </>
  );
}
