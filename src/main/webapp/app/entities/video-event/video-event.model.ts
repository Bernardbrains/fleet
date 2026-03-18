import dayjs from 'dayjs/esm';

export interface IVideoEvent {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  eventType?: string | null;
  videoUrl?: string | null;
  snapshotUrl?: string | null;
}

export type NewVideoEvent = Omit<IVideoEvent, 'id'> & { id: null };
