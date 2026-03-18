import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ISensor, NewSensor } from '../sensor.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISensor for edit and NewSensorFormGroupInput for create.
 */
type SensorFormGroupInput = ISensor | PartialWithRequiredKeyOf<NewSensor>;

type SensorFormDefaults = Pick<NewSensor, 'id'>;

type SensorFormGroupContent = {
  id: FormControl<ISensor['id'] | NewSensor['id']>;
  name: FormControl<ISensor['name']>;
  type: FormControl<ISensor['type']>;
  serialNumber: FormControl<ISensor['serialNumber']>;
  status: FormControl<ISensor['status']>;
};

export type SensorFormGroup = FormGroup<SensorFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class SensorFormService {
  createSensorFormGroup(sensor?: SensorFormGroupInput): SensorFormGroup {
    const sensorRawValue = {
      ...this.getFormDefaults(),
      ...(sensor ?? { id: null }),
    };
    return new FormGroup<SensorFormGroupContent>({
      id: new FormControl(
        { value: sensorRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(sensorRawValue.name),
      type: new FormControl(sensorRawValue.type, {
        validators: [Validators.required],
      }),
      serialNumber: new FormControl(sensorRawValue.serialNumber),
      status: new FormControl(sensorRawValue.status),
    });
  }

  getSensor(form: SensorFormGroup): ISensor | NewSensor {
    return form.getRawValue() as ISensor | NewSensor;
  }

  resetForm(form: SensorFormGroup, sensor: SensorFormGroupInput): void {
    const sensorRawValue = { ...this.getFormDefaults(), ...sensor };
    form.reset({
      ...sensorRawValue,
      id: { value: sensorRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): SensorFormDefaults {
    return {
      id: null,
    };
  }
}
