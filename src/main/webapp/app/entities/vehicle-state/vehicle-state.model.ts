import dayjs from 'dayjs/esm';

export interface IVehicleState {
  id: number;
  timestamp?: dayjs.Dayjs | null;
  fuelLevel?: number | null;
  engineStatus?: boolean | null;
  mileage?: number | null;
  temperature?: number | null;
}

export type NewVehicleState = Omit<IVehicleState, 'id'> & { id: null };
