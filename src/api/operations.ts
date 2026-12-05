import type { Action, Device, DeviceDetail, History, PageInfo } from './types';

export const LIST_DEVICES = `
  query ListDevices(
    $tenantId: String
    $imei: String
    $serialNumber: String
    $stateId: Int
    $page: Int
    $pageSize: Int
  ) {
    listDevices(
      tenantId: $tenantId
      imei: $imei
      serialNumber: $serialNumber
      stateId: $stateId
      page: $page
      pageSize: $pageSize
    ) {
      pageInfo {
        total_count
      }
      deviceList {
        id
        serialNumber
        modelMarketingName
        brandName
        IMEIs {
          imei
          isPrimary
        }
        state {
          id
          name
        }
        policy {
          id
          name
          color
        }
        lastCheckin
      }
    }
  }
`;

export type ListDevicesVars = {
  imei?: string;
  serialNumber?: string;
  stateId?: number;
  page: number;
  pageSize: number;
};

export type ListDevicesData = {
  listDevices: {
    pageInfo: PageInfo;
    deviceList: Device[];
  };
};

export const DEVICE_DETAIL = `
  query DeviceDetail($tenantId: String!, $deviceId: String!) {
    deviceDetail(tenantId: $tenantId, deviceId: $deviceId) {
      id
      serialNumber
      deviceBrandName
      deviceModelMarketingName
      imsi
      locale
      firstEnrollAt
      IMEIs {
        imei
        isPrimary
      }
      state {
        id
        name
      }
      policy {
        id
        name
        color
      }
      lastCheckin {
        label
        date
        color
      }
    }
  }
`;

export type DeviceDetailVars = {
  deviceId: string;
};

export type DeviceDetailData = {
  deviceDetail: DeviceDetail;
};

export const LIST_DEVICE_HISTORY = `
  query ListDeviceHistory($tenantId: String!, $deviceId: String!, $page: Int, $pageSize: Int) {
    listDeviceHistory(tenantId: $tenantId, deviceId: $deviceId, page: $page, pageSize: $pageSize) {
      pageInfo {
        total_count
      }
      histories {
        type
        createdAt
        email
        policyName
        nextPolicyName
        actionName
      }
    }
  }
`;

export type ListDeviceHistoryVars = {
  deviceId: string;
  page: number;
  pageSize: number;
};

export type ListDeviceHistoryData = {
  listDeviceHistory: {
    pageInfo: PageInfo;
    histories: History[];
  };
};

export const LIST_AVAILABLE_ACTIONS = `
  query ListAvailableActions($tenantId: String, $stateId: String) {
    listAvailableActions(tenantId: $tenantId, stateId: $stateId) {
      id
      actionName
      policyName
      stateId
    }
  }
`;

export type ListAvailableActionsVars = {
  stateId: string;
};

export type ListAvailableActionsData = {
  listAvailableActions: Action[];
};

export const ASSIGN_ACTION = `
  mutation AssignAction($tenantId: String!, $deviceId: String!, $actionId: String!) {
    assignAction(tenantId: $tenantId, deviceId: $deviceId, actionId: $actionId)
  }
`;

export type AssignActionVars = {
  deviceId: string;
  actionId: string;
};

export type AssignActionData = {
  assignAction: boolean;
};
