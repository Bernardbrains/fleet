import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IFuelLog, NewFuelLog } from '../fuel-log.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IFuelLog for edit and NewFuelLogFormGroupInput for create.
 */
type FuelLogFormGroupInput = IFuelLog | PartialWithRequiredKeyOf<NewFuelLog>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IFuelLog | NewFuelLog> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type FuelLogFormRawValue = FormValueOf<IFuelLog>;

type NewFuelLogFormRawValue = FormValueOf<NewFuelLog>;

type FuelLogFormDefaults = Pick<NewFuelLog, 'id' | 'timestamp'>;

type FuelLogFormGroupContent = {
  id: FormControl<FuelLogFormRawValue['id'] | NewFuelLog['id']>;
  timestamp: FormControl<FuelLogFormRawValue['timestamp']>;
  liters: FormControl<FuelLogFormRawValue['liters']>;
  cost: FormControl<FuelLogFormRawValue['cost']>;
  odometer: FormControl<FuelLogFormRawValue['odometer']>;
  location: FormControl<FuelLogFormRawValue['location']>;
};

export type FuelLogFormGroup = FormGroup<FuelLogFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class FuelLogFormService {
  createFuelLogFormGroup(fuelLog?: FuelLogFormGroupInput): FuelLogFormGroup {
    const fuelLogRawValue = this.convertFuelLogToFuelLogRawValue({
      ...this.getFormDefaults(),
      ...(fuelLog ?? { id: null }),
    });
    return new FormGroup<FuelLogFormGroupContent>({
      id: new FormControl(
        { value: fuelLogRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(fuelLogRawValue.timestamp, {
        validators: [Validators.required],
      }),
      liters: new FormControl(fuelLogRawValue.liters, {
        validators: [Validators.required],
      }),
      cost: new FormControl(fuelLogRawValue.cost),
      odometer: new FormControl(fuelLogRawValue.odometer),
      location: new FormControl(fuelLogRawValue.location),
    });
  }

  getFuelLog(form: FuelLogFormGroup): IFuelLog | NewFuelLog {
    return this.convertFuelLogRawValueToFuelLog(form.getRawValue() as FuelLogFormRawValue | NewFuelLogFormRawValue);
  }

  resetForm(form: FuelLogFormGroup, fuelLog: FuelLogFormGroupInput): void {
    const fuelLogRawValue = this.convertFuelLogToFuelLogRawValue({ ...this.getFormDefaults(), ...fuelLog });
    form.reset({
      ...fuelLogRawValue,
      id: { value: fuelLogRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): FuelLogFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
    };
  }

  private convertFuelLogRawValueToFuelLog(rawFuelLog: FuelLogFormRawValue | NewFuelLogFormRawValue): IFuelLog | NewFuelLog {
    return {
      ...rawFuelLog,
      timestamp: dayjs(rawFuelLog.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertFuelLogToFuelLogRawValue(
    fuelLog: IFuelLog | (Partial<NewFuelLog> & FuelLogFormDefaults),
  ): FuelLogFormRawValue | PartialWithRequiredKeyOf<NewFuelLogFormRawValue> {
    return {
      ...fuelLog,
      timestamp: fuelLog.timestamp ? fuelLog.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
