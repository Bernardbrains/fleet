import dayjs from 'dayjs/esm';

import { IFuelLog, NewFuelLog } from './fuel-log.model';

export const sampleWithRequiredData: IFuelLog = {
  id: 24261,
  timestamp: dayjs('2026-03-18T14:42'),
  liters: 6329.95,
};

export const sampleWithPartialData: IFuelLog = {
  id: 9276,
  timestamp: dayjs('2026-03-18T18:08'),
  liters: 2224.62,
  odometer: 24797.1,
  location: 'inasmuch but jubilantly',
};

export const sampleWithFullData: IFuelLog = {
  id: 7210,
  timestamp: dayjs('2026-03-18T01:36'),
  liters: 17970.54,
  cost: 8179.94,
  odometer: 23281.39,
  location: 'lashes zowie',
};

export const sampleWithNewData: NewFuelLog = {
  timestamp: dayjs('2026-03-18T07:54'),
  liters: 14249.48,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
