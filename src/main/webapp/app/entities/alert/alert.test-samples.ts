import dayjs from 'dayjs/esm';

import { IAlert, NewAlert } from './alert.model';

export const sampleWithRequiredData: IAlert = {
  id: 5277,
  message: 'phew hm like',
  type: 'ROUTE_DEVIATION',
  severity: 'MEDIUM',
  timestamp: dayjs('2026-03-18T07:31'),
};

export const sampleWithPartialData: IAlert = {
  id: 18160,
  message: 'because oh nectarine',
  type: 'DOOR_OPEN',
  severity: 'LOW',
  timestamp: dayjs('2026-03-18T04:15'),
  resolved: false,
};

export const sampleWithFullData: IAlert = {
  id: 22495,
  message: 'midst',
  type: 'GEOFENCE_BREACH',
  severity: 'LOW',
  timestamp: dayjs('2026-03-18T05:31'),
  resolved: true,
};

export const sampleWithNewData: NewAlert = {
  message: 'upright',
  type: 'DOOR_OPEN',
  severity: 'LOW',
  timestamp: dayjs('2026-03-18T09:39'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
