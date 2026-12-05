import {
  LIST_AVAILABLE_ACTIONS,
  type ListAvailableActionsData,
  type ListAvailableActionsVars,
} from '../api/operations';
import type { State } from '../api/types';
import { ErrorList } from '../components/ErrorList';
import { useTenantQuery } from '../tenant/useTenantQuery';
import { deviceActionsKey } from './queryKeys';
import { useAssignAction } from './useAssignAction';

type DeviceActionsProps = {
  deviceId: string;
  state: State;
};

export function DeviceActions({ deviceId, state }: DeviceActionsProps) {
  const actionsQuery = useTenantQuery<ListAvailableActionsData, ListAvailableActionsVars>(
    LIST_AVAILABLE_ACTIONS,
    {
      variables: { stateId: String(state.id) },
      fetchFirst: true,
      queryKey: deviceActionsKey(deviceId),
    },
  );
  const { assignAction, loading, errors } = useAssignAction(deviceId);

  const actions = actionsQuery.data?.listAvailableActions ?? [];

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        {actions.map((action) => (
          <button
            key={action.id}
            type="button"
            className="rounded border px-3 py-1 text-sm disabled:opacity-40"
            disabled={loading || actionsQuery.loading}
            onClick={() => assignAction(action, state)}
          >
            {action.actionName}
          </button>
        ))}
        {loading && <span className="text-sm text-gray-500">Saving…</span>}
      </div>
      <ErrorList errors={actionsQuery.errors} />
      <ErrorList errors={errors} />
    </div>
  );
}
