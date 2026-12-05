import { useState } from 'react';
import {
  LIST_DEVICE_HISTORY,
  type ListDeviceHistoryData,
  type ListDeviceHistoryVars,
} from '../api/operations';
import { ErrorList } from '../components/ErrorList';
import { Pagination } from '../components/Pagination';
import { useTenantQuery } from '../tenant/useTenantQuery';
import { deviceHistoryKey } from './queryKeys';

const PAGE_SIZE = 5;

export function DeviceHistory({ deviceId }: { deviceId: string }) {
  const [page, setPage] = useState(1);

  const { data, loading, errors } = useTenantQuery<ListDeviceHistoryData, ListDeviceHistoryVars>(
    LIST_DEVICE_HISTORY,
    {
      variables: { deviceId, page, pageSize: PAGE_SIZE },
      fetchFirst: true,
      queryKey: deviceHistoryKey(deviceId),
    },
  );

  const histories = data?.listDeviceHistory.histories ?? [];
  const totalCount = data?.listDeviceHistory.pageInfo.total_count ?? 0;

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-semibold">History</h2>
        {loading && <span className="text-sm text-gray-500">Loading…</span>}
      </div>

      <ErrorList errors={errors} />

      {data && histories.length === 0 && <p className="text-sm">No history for this device.</p>}

      {histories.length > 0 && (
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2">Event</th>
              <th>Policy change</th>
              <th>When</th>
              <th>Operator</th>
            </tr>
          </thead>
          <tbody>
            {histories.map((entry, index) => (
              <tr key={index} className="border-b">
                <td className="py-2">{entry.type}</td>
                <td>
                  {entry.policyName} → {entry.nextPolicyName}
                </td>
                <td>{new Date(entry.createdAt).toLocaleString()}</td>
                <td>{entry.email}</td>
              </tr>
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
