import { ISensor, NewSensor } from './sensor.model';

export const sampleWithRequiredData: ISensor = {
  id: 4069,
  type: 'LOAD',
};

export const sampleWithPartialData: ISensor = {
  id: 27446,
  type: 'LOAD',
};

export const sampleWithFullData: ISensor = {
  id: 31348,
  name: 'blah phooey acquaintance',
  type: 'CAMERA',
  serialNumber: 'video oh',
  status: 'psst',
};

export const sampleWithNewData: NewSensor = {
  type: 'DOOR',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
