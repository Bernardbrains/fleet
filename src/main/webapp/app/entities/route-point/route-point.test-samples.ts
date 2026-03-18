import dayjs from 'dayjs/esm';

import { IRoutePoint, NewRoutePoint } from './route-point.model';

export const sampleWithRequiredData: IRoutePoint = {
  id: 14745,
  sequence: 11488,
  latitude: 17065.54,
  longitude: 5101.04,
};

export const sampleWithPartialData: IRoutePoint = {
  id: 12830,
  sequence: 22088,
  latitude: 30940.58,
  longitude: 17716.39,
};

export const sampleWithFullData: IRoutePoint = {
  id: 22319,
  sequence: 12233,
  latitude: 2555.75,
  longitude: 17482.27,
  expectedArrivalTime: dayjs('2026-03-17T23:46'),
};

export const sampleWithNewData: NewRoutePoint = {
  sequence: 702,
  latitude: 17189.62,
  longitude: 19630.68,
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
