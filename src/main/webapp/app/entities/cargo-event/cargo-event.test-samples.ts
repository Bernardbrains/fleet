import dayjs from 'dayjs/esm';

import { ICargoEvent, NewCargoEvent } from './cargo-event.model';

export const sampleWithRequiredData: ICargoEvent = {
  id: 32093,
  timestamp: dayjs('2026-03-18T05:03'),
  type: 'questioningly though since',
};

export const sampleWithPartialData: ICargoEvent = {
  id: 24256,
  timestamp: dayjs('2026-03-17T22:41'),
  type: 'brr',
  quantityChange: 10402.79,
  location: 'sleet',
};

export const sampleWithFullData: ICargoEvent = {
  id: 11826,
  timestamp: dayjs('2026-03-18T09:04'),
  type: 'like',
  quantityChange: 29055.24,
  location: 'spotless plus above',
};

export const sampleWithNewData: NewCargoEvent = {
  timestamp: dayjs('2026-03-18T19:48'),
  type: 'gloat sting gladly',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
