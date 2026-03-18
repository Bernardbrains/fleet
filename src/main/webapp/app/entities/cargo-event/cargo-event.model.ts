import dayjs from 'dayjs/esm';

export interface ICargoEvent {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  type?: string | null;
  quantityChange?: number | null;
  location?: string | null;
}

export type NewCargoEvent = Omit<ICargoEvent, 'id'> & { id: null };
