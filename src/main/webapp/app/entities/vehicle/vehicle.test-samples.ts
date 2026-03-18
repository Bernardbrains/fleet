import { IVehicle, NewVehicle } from './vehicle.model';

export const sampleWithRequiredData: IVehicle = {
  id: 7486,
  plateNumber: 'snack',
  status: 'DECOMMISSIONED',
};

export const sampleWithPartialData: IVehicle = {
  id: 20398,
  plateNumber: 'stigmatize considering',
  type: 'obligation what whenever',
  capacity: 30758.76,
  status: 'ACTIVE',
};

export const sampleWithFullData: IVehicle = {
  id: 12947,
  plateNumber: 'eek boo broken',
  vin: 'busily',
  type: 'deploy',
  capacity: 28199.24,
  status: 'ACTIVE',
  currentMileage: 1901.6,
};

export const sampleWithNewData: NewVehicle = {
  plateNumber: 'tremendously glisten',
  status: 'MAINTENANCE',
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
