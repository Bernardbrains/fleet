import dayjs from 'dayjs/esm';

import { ISystemEvent, NewSystemEvent } from './system-event.model';

export const sampleWithRequiredData: ISystemEvent = {
  id: 29157,
  eventType: 'boohoo badly',
  timestamp: dayjs('2026-03-18T15:31'),
};

export const sampleWithPartialData: ISystemEvent = {
  id: 16558,
  eventType: 'whenever duh helpfully',
  sourceId: 32185,
  timestamp: dayjs('2026-03-18T06:34'),
};

export const sampleWithFullData: ISystemEvent = {
  id: 11766,
  eventType: 'imaginative',
  sourceType: 'SYSTEM',
  sourceId: 3003,
  timestamp: dayjs('2026-03-18T09:55'),
  description: 'address determined',
  severity: 'geez avalanche',
};

export const sampleWithNewData: NewSystemEvent = {
  eventType: 'faithfully wisely',
  timestamp: dayjs('2026-03-18T08:40'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
