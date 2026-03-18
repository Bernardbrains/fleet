import dayjs from 'dayjs/esm';

export interface ITrackingData {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  latitude?: number | null;
  longitude?: number | null;
  speed?: number | null;
  heading?: number | null;
  ignitionOn?: boolean | null;
  odometer?: number | null;
}

export type NewTrackingData = Omit<ITrackingData, 'id'> & { id: null };
