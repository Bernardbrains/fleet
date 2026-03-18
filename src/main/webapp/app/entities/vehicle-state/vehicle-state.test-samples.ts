import dayjs from 'dayjs/esm';

import { IVehicleState, NewVehicleState } from './vehicle-state.model';

export const sampleWithRequiredData: IVehicleState = {
  id: 3590,
  timestamp: dayjs('2026-03-18T17:52'),
};

export const sampleWithPartialData: IVehicleState = {
  id: 17078,
  timestamp: dayjs('2026-03-18T15:45'),
  temperature: 12701.18,
};

export const sampleWithFullData: IVehicleState = {
  id: 30014,
  timestamp: dayjs('2026-03-18T14:19'),
  fuelLevel: 20074.1,
  engineStatus: false,
  mileage: 16602.19,
  temperature: 9878.17,
};

export const sampleWithNewData: NewVehicleState = {
  timestamp: dayjs('2026-03-18T00:51'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
