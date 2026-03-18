import { IDriver, NewDriver } from './driver.model';

export const sampleWithRequiredData: IDriver = {
  id: 24659,
  name: 'extremely onto',
  licenseNumber: 'ew politely',
};

export const sampleWithPartialData: IDriver = {
  id: 21840,
  name: 'circumference license onto',
  licenseNumber: 'boohoo kick',
  phone: '403.996.1736',
  status: 'SUSPENDED',
};

export const sampleWithFullData: IDriver = {
  id: 28897,
  name: 'fooey yum',
  licenseNumber: 'pish',
  phone: '1-449-261-5553',
  status: 'INACTIVE',
};

export const sampleWithNewData: NewDriver = {
  name: 'positively lively',
  licenseNumber: 'in',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
