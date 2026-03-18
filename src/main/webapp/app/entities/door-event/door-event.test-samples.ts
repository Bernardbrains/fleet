import dayjs from 'dayjs/esm';

import { IDoorEvent, NewDoorEvent } from './door-event.model';

export const sampleWithRequiredData: IDoorEvent = {
  id: 26482,
  timestamp: dayjs('2026-03-17T23:32'),
  doorOpen: false,
};

export const sampleWithPartialData: IDoorEvent = {
  id: 2055,
  timestamp: dayjs('2026-03-18T19:44'),
  doorOpen: false,
};

export const sampleWithFullData: IDoorEvent = {
  id: 24707,
  timestamp: dayjs('2026-03-18T02:27'),
  doorOpen: false,
  location: 'dirty jovially',
};

export const sampleWithNewData: NewDoorEvent = {
  timestamp: dayjs('2026-03-18T11:22'),
  doorOpen: true,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
