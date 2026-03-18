import dayjs from 'dayjs/esm';

export interface IRoutePoint {
  id: number;
  sequence?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  expectedArrivalTime?: dayjs.Dayjs | null;
}

export type NewRoutePoint = Omit<IRoutePoint, 'id'> & { id: null };
