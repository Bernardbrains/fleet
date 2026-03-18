import dayjs from 'dayjs/esm';

import { IVideoEvent, NewVideoEvent } from './video-event.model';

export const sampleWithRequiredData: IVideoEvent = {
  id: 23856,
  timestamp: dayjs('2026-03-18T22:01'),
};

export const sampleWithPartialData: IVideoEvent = {
  id: 25248,
  timestamp: dayjs('2026-03-18T04:38'),
  eventType: 'clamour',
  videoUrl: 'well',
  snapshotUrl: 'zowie concerning interestingly',
};

export const sampleWithFullData: IVideoEvent = {
  id: 17959,
  timestamp: dayjs('2026-03-18T03:49'),
  eventType: 'whoever',
  videoUrl: 'well-lit',
  snapshotUrl: 'quicker ouch',
};

export const sampleWithNewData: NewVideoEvent = {
  timestamp: dayjs('2026-03-18T13:05'),
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
