import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IVehicle, NewVehicle } from '../vehicle.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IVehicle for edit and NewVehicleFormGroupInput for create.
 */
type VehicleFormGroupInput = IVehicle | PartialWithRequiredKeyOf<NewVehicle>;

type VehicleFormDefaults = Pick<NewVehicle, 'id'>;

type VehicleFormGroupContent = {
  id: FormControl<IVehicle['id'] | NewVehicle['id']>;
  plateNumber: FormControl<IVehicle['plateNumber']>;
  vin: FormControl<IVehicle['vin']>;
  type: FormControl<IVehicle['type']>;
  capacity: FormControl<IVehicle['capacity']>;
  status: FormControl<IVehicle['status']>;
  currentMileage: FormControl<IVehicle['currentMileage']>;
};

export type VehicleFormGroup = FormGroup<VehicleFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class VehicleFormService {
  createVehicleFormGroup(vehicle?: VehicleFormGroupInput): VehicleFormGroup {
    const vehicleRawValue = {
      ...this.getFormDefaults(),
      ...(vehicle ?? { id: null }),
    };
    return new FormGroup<VehicleFormGroupContent>({
      id: new FormControl(
        { value: vehicleRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      plateNumber: new FormControl(vehicleRawValue.plateNumber, {
        validators: [Validators.required],
      }),
      vin: new FormControl(vehicleRawValue.vin),
      type: new FormControl(vehicleRawValue.type),
      capacity: new FormControl(vehicleRawValue.capacity),
      status: new FormControl(vehicleRawValue.status, {
        validators: [Validators.required],
      }),
      currentMileage: new FormControl(vehicleRawValue.currentMileage),
    });
  }

  getVehicle(form: VehicleFormGroup): IVehicle | NewVehicle {
    return form.getRawValue() as IVehicle | NewVehicle;
  }

  resetForm(form: VehicleFormGroup, vehicle: VehicleFormGroupInput): void {
    const vehicleRawValue = { ...this.getFormDefaults(), ...vehicle };
    form.reset({
      ...vehicleRawValue,
      id: { value: vehicleRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): VehicleFormDefaults {
    return {
      id: null,
    };
  }
}
