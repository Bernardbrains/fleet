import dayjs from 'dayjs/esm';

export interface INotification {
  id: number;
  channel?: string | null;
  recipient?: string | null;
  sentAt?: dayjs.Dayjs | null;
  status?: string | null;
}

export type NewNotification = Omit<INotification, 'id'> & { id: null };
