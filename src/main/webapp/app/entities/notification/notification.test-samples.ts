import dayjs from 'dayjs/esm';

import { INotification, NewNotification } from './notification.model';

export const sampleWithRequiredData: INotification = {
  id: 10110,
};

export const sampleWithPartialData: INotification = {
  id: 29,
  sentAt: dayjs('2026-03-17T23:58'),
};

export const sampleWithFullData: INotification = {
  id: 5787,
  channel: 'some extra-large',
  recipient: 'bruised',
  sentAt: dayjs('2026-03-18T10:37'),
  status: 'once',
};

export const sampleWithNewData: NewNotification = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
