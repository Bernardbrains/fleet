import dayjs from 'dayjs/esm';

export interface IDoorEvent {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  doorOpen?: boolean | null;
  location?: string | null;
}

export type NewDoorEvent = Omit<IDoorEvent, 'id'> & { id: null };
