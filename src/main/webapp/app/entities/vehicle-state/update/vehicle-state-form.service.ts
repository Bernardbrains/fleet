import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IVehicleState, NewVehicleState } from '../vehicle-state.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IVehicleState for edit and NewVehicleStateFormGroupInput for create.
 */
type VehicleStateFormGroupInput = IVehicleState | PartialWithRequiredKeyOf<NewVehicleState>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IVehicleState | NewVehicleState> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type VehicleStateFormRawValue = FormValueOf<IVehicleState>;

type NewVehicleStateFormRawValue = FormValueOf<NewVehicleState>;

type VehicleStateFormDefaults = Pick<NewVehicleState, 'id' | 'timestamp' | 'engineStatus'>;

type VehicleStateFormGroupContent = {
  id: FormControl<VehicleStateFormRawValue['id'] | NewVehicleState['id']>;
  timestamp: FormControl<VehicleStateFormRawValue['timestamp']>;
  fuelLevel: FormControl<VehicleStateFormRawValue['fuelLevel']>;
  engineStatus: FormControl<VehicleStateFormRawValue['engineStatus']>;
  mileage: FormControl<VehicleStateFormRawValue['mileage']>;
  temperature: FormControl<VehicleStateFormRawValue['temperature']>;
};

export type VehicleStateFormGroup = FormGroup<VehicleStateFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class VehicleStateFormService {
  createVehicleStateFormGroup(vehicleState?: VehicleStateFormGroupInput): VehicleStateFormGroup {
    const vehicleStateRawValue = this.convertVehicleStateToVehicleStateRawValue({
      ...this.getFormDefaults(),
      ...(vehicleState ?? { id: null }),
    });
    return new FormGroup<VehicleStateFormGroupContent>({
      id: new FormControl(
        { value: vehicleStateRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(vehicleStateRawValue.timestamp, {
        validators: [Validators.required],
      }),
      fuelLevel: new FormControl(vehicleStateRawValue.fuelLevel),
      engineStatus: new FormControl(vehicleStateRawValue.engineStatus),
      mileage: new FormControl(vehicleStateRawValue.mileage),
      temperature: new FormControl(vehicleStateRawValue.temperature),
    });
  }

  getVehicleState(form: VehicleStateFormGroup): IVehicleState | NewVehicleState {
    return this.convertVehicleStateRawValueToVehicleState(form.getRawValue() as VehicleStateFormRawValue | NewVehicleStateFormRawValue);
  }

  resetForm(form: VehicleStateFormGroup, vehicleState: VehicleStateFormGroupInput): void {
    const vehicleStateRawValue = this.convertVehicleStateToVehicleStateRawValue({ ...this.getFormDefaults(), ...vehicleState });
    form.reset({
      ...vehicleStateRawValue,
      id: { value: vehicleStateRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): VehicleStateFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
      engineStatus: false,
    };
  }

  private convertVehicleStateRawValueToVehicleState(
    rawVehicleState: VehicleStateFormRawValue | NewVehicleStateFormRawValue,
  ): IVehicleState | NewVehicleState {
    return {
      ...rawVehicleState,
      timestamp: dayjs(rawVehicleState.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertVehicleStateToVehicleStateRawValue(
    vehicleState: IVehicleState | (Partial<NewVehicleState> & VehicleStateFormDefaults),
  ): VehicleStateFormRawValue | PartialWithRequiredKeyOf<NewVehicleStateFormRawValue> {
    return {
      ...vehicleState,
      timestamp: vehicleState.timestamp ? vehicleState.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
