import type { State } from '../api/types';

export const DEVICE_STATES: State[] = [
  { id: 1, name: 'ENROLLED' },
  { id: 2, name: 'ACTIVE' },
  { id: 3, name: 'LOCKED' },
  { id: 4, name: 'RELEASED' },
];

export function stateById(stateId: number): State {
  return DEVICE_STATES.find((state) => state.id === stateId) ?? { id: stateId, name: 'UNKNOWN' };
}
