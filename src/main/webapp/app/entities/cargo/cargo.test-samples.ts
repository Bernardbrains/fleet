import { ICargo, NewCargo } from './cargo.model';

export const sampleWithRequiredData: ICargo = {
  id: 28026,
};

export const sampleWithPartialData: ICargo = {
  id: 18463,
  description: 'kettledrum',
};

export const sampleWithFullData: ICargo = {
  id: 7066,
  description: 'depend',
  weight: 23929.71,
  volume: 14033.37,
  status: 'aw investigate',
};

export const sampleWithNewData: NewCargo = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
