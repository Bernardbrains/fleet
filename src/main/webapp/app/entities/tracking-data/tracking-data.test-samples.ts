import dayjs from 'dayjs/esm';

import { ITrackingData, NewTrackingData } from './tracking-data.model';

export const sampleWithRequiredData: ITrackingData = {
  id: 29676,
  timestamp: dayjs('2026-03-18T19:05'),
  latitude: 5349.51,
  longitude: 19201.12,
};

export const sampleWithPartialData: ITrackingData = {
  id: 27480,
  timestamp: dayjs('2026-03-18T12:21'),
  latitude: 28227.77,
  longitude: 18102.09,
  ignitionOn: true,
  odometer: 6797.58,
};

export const sampleWithFullData: ITrackingData = {
  id: 23879,
  timestamp: dayjs('2026-03-18T03:37'),
  latitude: 31076.06,
  longitude: 11993.76,
  speed: 32251.88,
  heading: 25492.15,
  ignitionOn: false,
  odometer: 9042.57,
};

export const sampleWithNewData: NewTrackingData = {
  timestamp: dayjs('2026-03-18T04:25'),
  latitude: 17833.97,
  longitude: 13197.77,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
