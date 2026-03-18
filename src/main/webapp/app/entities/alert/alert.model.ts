import dayjs from 'dayjs/esm';

import { AlertSeverity } from 'app/entities/enumerations/alert-severity.model';
import { AlertType } from 'app/entities/enumerations/alert-type.model';

export interface IAlert {
  id: number;
  message?: string | null;
  type?: keyof typeof AlertType | null;
  severity?: keyof typeof AlertSeverity | null;
  timestamp?: dayjs.Dayjs | null;
  resolved?: boolean | null;
}

export type NewAlert = Omit<IAlert, 'id'> & { id: null };
