import dayjs from 'dayjs/esm';

export interface IFuelLog {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  liters?: number | null;
  cost?: number | null;
  odometer?: number | null;
  location?: string | null;
}

export type NewFuelLog = Omit<IFuelLog, 'id'> & { id: null };
