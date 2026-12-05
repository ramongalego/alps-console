import { useState } from 'react';
import { LIST_DEVICES, type ListDevicesData, type ListDevicesVars } from '../api/operations';
import type { Device } from '../api/types';
import { ErrorList } from '../components/ErrorList';
import { Pagination } from '../components/Pagination';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useTenantQuery } from '../tenant/useTenantQuery';

const PAGE_SIZE = 10;
const SEARCH_DEBOUNCE_MS = 300;

const STATE_OPTIONS = [
  { id: 1, name: 'ENROLLED' },
  { id: 2, name: 'ACTIVE' },
  { id: 3, name: 'LOCKED' },
  { id: 4, name: 'RELEASED' },
];

function searchVariables(search: string): Pick<ListDevicesVars, 'imei' | 'serialNumber'> {
  const term = search.trim();
  if (term === '') return {};
  return /^\d+$/.test(term) ? { imei: term } : { serialNumber: term };
}

type DeviceListProps = {
  selectedDeviceId: string | null;
  onSelect: (deviceId: string) => void;
};

export function DeviceList({ selectedDeviceId, onSelect }: DeviceListProps) {
  const [search, setSearch] = useState('');
  const [stateId, setStateId] = useState<number | undefined>(undefined);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const filtersKey = `${debouncedSearch}|${stateId}`;
  const [pageState, setPageState] = useState({ filtersKey, page: 1 });
  if (pageState.filtersKey !== filtersKey) {
    setPageState({ filtersKey, page: 1 });
  }
  const page = pageState.page;
  const setPage = (nextPage: number) => setPageState({ filtersKey, page: nextPage });

  const { data, loading, errors } = useTenantQuery<ListDevicesData, ListDevicesVars>(
    LIST_DEVICES,
    {
      variables: { ...searchVariables(debouncedSearch), stateId, page, pageSize: PAGE_SIZE },
      fetchFirst: true,
      queryKey: 'devices',
    },
  );

  const devices = data?.listDevices.deviceList ?? [];
  const totalCount = data?.listDevices.pageInfo.total_count ?? 0;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="search"
          aria-label="Search devices"
          placeholder="Search by IMEI or serial number"
          className="w-72 rounded border px-2 py-1"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <select
          aria-label="Filter by state"
          className="rounded border px-2 py-1"
          value={stateId ?? ''}
          onChange={(event) =>
            setStateId(event.target.value ? Number(event.target.value) : undefined)
          }
        >
          <option value="">All states</option>
          {STATE_OPTIONS.map((state) => (
            <option key={state.id} value={state.id}>
              {state.name}
            </option>
          ))}
        </select>
        {loading && <span className="text-sm text-gray-500">Loading…</span>}
      </div>

      <ErrorList errors={errors} />

      {data && devices.length === 0 && <p className="text-sm">No devices match.</p>}

      {devices.length > 0 && (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2">Serial number</th>
              <th>Primary IMEI</th>
              <th>Model</th>
              <th>State</th>
              <th>Last check-in</th>
            </tr>
          </thead>
          <tbody>
            {devices.map((device) => (
              <DeviceRow
                key={device.id}
                device={device}
                selected={device.id === selectedDeviceId}
                onSelect={onSelect}
              />
            ))}
          </tbody>
        </table>
      )}

      {data && (
        <Pagination
          page={page}
          pageSize={PAGE_SIZE}
          totalCount={totalCount}
          disabled={loading}
          onPageChange={setPage}
        />
      )}
    </section>
  );
}

type DeviceRowProps = {
  device: Device;
  selected: boolean;
  onSelect: (deviceId: string) => void;
};

function DeviceRow({ device, selected, onSelect }: DeviceRowProps) {
  const primaryImei = device.IMEIs.find((imei) => imei.isPrimary)?.imei ?? '—';

  return (
    <tr
      className={`cursor-pointer border-b ${selected ? 'bg-blue-50' : 'hover:bg-gray-50'}`}
      onClick={() => onSelect(device.id)}
    >
      <td className="py-2">{device.serialNumber}</td>
      <td>{primaryImei}</td>
      <td>{device.modelMarketingName}</td>
      <td>{device.state.name}</td>
      <td>{new Date(device.lastCheckin).toLocaleString()}</td>
    </tr>
  );
}
