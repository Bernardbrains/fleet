import dayjs from 'dayjs/esm';

import { ITrip, NewTrip } from './trip.model';

export const sampleWithRequiredData: ITrip = {
  id: 2102,
  origin: 'while phew',
  destination: 'righteously generally meanwhile',
};

export const sampleWithPartialData: ITrip = {
  id: 19556,
  name: 'disapprove',
  origin: 'traditionalism intently instruction',
  destination: 'rejoin gleefully',
  plannedStartTime: dayjs('2026-03-18T14:07'),
  actualStartTime: dayjs('2026-03-18T00:22'),
  actualEndTime: dayjs('2026-03-18T20:31'),
  expectedDistance: 25484.1,
  actualDistance: 26737.76,
  actualDuration: 27325.27,
};

export const sampleWithFullData: ITrip = {
  id: 7049,
  name: 'utterly',
  origin: 'why',
  destination: 'muted',
  plannedStartTime: dayjs('2026-03-18T00:25'),
  plannedEndTime: dayjs('2026-03-18T20:09'),
  actualStartTime: dayjs('2026-03-18T14:18'),
  actualEndTime: dayjs('2026-03-18T20:50'),
  expectedDistance: 20021.31,
  actualDistance: 26459.77,
  expectedDuration: 10661.75,
  actualDuration: 24186.08,
  status: 'PLANNED',
};

export const sampleWithNewData: NewTrip = {
  origin: 'spiffy though like',
  destination: 'once sticky on',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
