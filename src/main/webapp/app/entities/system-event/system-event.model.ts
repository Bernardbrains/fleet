import dayjs from 'dayjs/esm';

import { EventSourceType } from 'app/entities/enumerations/event-source-type.model';

export interface ISystemEvent {
  id: number;
  eventType?: string | null;
  sourceType?: keyof typeof EventSourceType | null;
  sourceId?: number | null;
  timestamp?: dayjs.Dayjs | null;
  description?: string | null;
  severity?: string | null;
}

export type NewSystemEvent = Omit<ISystemEvent, 'id'> & { id: null };
