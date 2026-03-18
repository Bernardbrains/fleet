import { DriverStatus } from 'app/entities/enumerations/driver-status.model';

export interface IDriver {
  id: number;
  name?: string | null;
  licenseNumber?: string | null;
  phone?: string | null;
  status?: keyof typeof DriverStatus | null;
}

export type NewDriver = Omit<IDriver, 'id'> & { id: null };
