export type PageInfo = {
  total_count: number;
};

export type IMEI = {
  imei: string;
  isPrimary: boolean;
};

export type State = {
  id: number;
  name: string;
};

export type Policy = {
  id: string;
  name: string;
  color: string;
};

export type Device = {
  id: string;
  serialNumber: string;
  modelMarketingName: string;
  brandName: string;
  IMEIs: IMEI[];
  state: State;
  policy: Policy;
  lastCheckin: string;
};

export type DeviceDetail = {
  id: string;
  serialNumber: string;
  deviceBrandName: string;
  deviceModelMarketingName: string;
  imsi: string | null;
  locale: string;
  firstEnrollAt: string;
  IMEIs: IMEI[];
  state: State;
  policy: Policy | null;
  lastCheckin: {
    label: string;
    date: string;
    color: string;
  };
};

export type History = {
  type: string;
  createdAt: string;
  email: string;
  policyName: string;
  nextPolicyName: string;
  actionName: string;
};

export type Action = {
  id: string;
  actionName: string;
  policyName: string;
  stateId: number;
};
