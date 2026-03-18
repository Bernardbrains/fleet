import { SensorType } from 'app/entities/enumerations/sensor-type.model';

export interface ISensor {
  id: number;
  name?: string | null;
  type?: keyof typeof SensorType | null;
  serialNumber?: string | null;
  status?: string | null;
}

export type NewSensor = Omit<ISensor, 'id'> & { id: null };
