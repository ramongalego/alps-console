import {
  ASSIGN_ACTION,
  type AssignActionData,
  type AssignActionVars,
  type DeviceDetailData,
  type ListDevicesData,
} from '../api/operations';
import type { Action, State } from '../api/types';
import { invalidateQueries, updateQueryData } from '../data/cache';
import { useTenantMutation } from '../tenant/useTenantMutation';
import { stateById } from './deviceStates';
import { DEVICE_LIST_KEY, deviceDetailKey, deviceHistoryKey } from './queryKeys';

function setCachedDeviceState(deviceId: string, state: State) {
  updateQueryData(deviceDetailKey(deviceId), (data) => {
    const { deviceDetail } = data as DeviceDetailData;
    return { deviceDetail: { ...deviceDetail, state } };
  });

  updateQueryData(DEVICE_LIST_KEY, (data) => {
    const { listDevices } = data as ListDevicesData;
    return {
      listDevices: {
        ...listDevices,
        deviceList: listDevices.deviceList.map((device) =>
          device.id === deviceId ? { ...device, state } : device,
        ),
      },
    };
  });
}

export function useAssignAction(deviceId: string) {
  const { loading, errors, mutateData } = useTenantMutation<AssignActionData, AssignActionVars>(
    ASSIGN_ACTION,
    { throwError: true },
  );

  const assignAction = async (action: Action, currentState: State) => {
    setCachedDeviceState(deviceId, stateById(action.stateId));

    try {
      await mutateData({ deviceId, actionId: action.id });
      invalidateQueries(deviceHistoryKey(deviceId));
    } catch {
      setCachedDeviceState(deviceId, currentState);
      invalidateQueries(DEVICE_LIST_KEY);
    }

    invalidateQueries(deviceDetailKey(deviceId));
  };

  return { assignAction, loading, errors };
}
