import dayjs from 'dayjs/esm';

import { TripStatus } from 'app/entities/enumerations/trip-status.model';

export interface ITrip {
  id: number;
  name?: string | null;
  origin?: string | null;
  destination?: string | null;
  plannedStartTime?: dayjs.Dayjs | null;
  plannedEndTime?: dayjs.Dayjs | null;
  actualStartTime?: dayjs.Dayjs | null;
  actualEndTime?: dayjs.Dayjs | null;
  expectedDistance?: number | null;
  actualDistance?: number | null;
  expectedDuration?: number | null;
  actualDuration?: number | null;
  status?: keyof typeof TripStatus | null;
}

export type NewTrip = Omit<ITrip, 'id'> & { id: null };
