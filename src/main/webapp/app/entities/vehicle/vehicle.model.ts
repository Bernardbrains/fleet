import { VehicleStatus } from 'app/entities/enumerations/vehicle-status.model';

export interface IVehicle {
  id: number;
  plateNumber?: string | null;
  vin?: string | null;
  type?: string | null;
  capacity?: number | null;
  status?: keyof typeof VehicleStatus | null;
  currentMileage?: number | null;
}

export type NewVehicle = Omit<IVehicle, 'id'> & { id: null };
