import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { IDriver, NewDriver } from '../driver.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IDriver for edit and NewDriverFormGroupInput for create.
 */
type DriverFormGroupInput = IDriver | PartialWithRequiredKeyOf<NewDriver>;

type DriverFormDefaults = Pick<NewDriver, 'id'>;

type DriverFormGroupContent = {
  id: FormControl<IDriver['id'] | NewDriver['id']>;
  name: FormControl<IDriver['name']>;
  licenseNumber: FormControl<IDriver['licenseNumber']>;
  phone: FormControl<IDriver['phone']>;
  status: FormControl<IDriver['status']>;
};

export type DriverFormGroup = FormGroup<DriverFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class DriverFormService {
  createDriverFormGroup(driver?: DriverFormGroupInput): DriverFormGroup {
    const driverRawValue = {
      ...this.getFormDefaults(),
      ...(driver ?? { id: null }),
    };
    return new FormGroup<DriverFormGroupContent>({
      id: new FormControl(
        { value: driverRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(driverRawValue.name, {
        validators: [Validators.required],
      }),
      licenseNumber: new FormControl(driverRawValue.licenseNumber, {
        validators: [Validators.required],
      }),
      phone: new FormControl(driverRawValue.phone),
      status: new FormControl(driverRawValue.status),
    });
  }

  getDriver(form: DriverFormGroup): IDriver | NewDriver {
    return form.getRawValue() as IDriver | NewDriver;
  }

  resetForm(form: DriverFormGroup, driver: DriverFormGroupInput): void {
    const driverRawValue = { ...this.getFormDefaults(), ...driver };
    form.reset({
      ...driverRawValue,
      id: { value: driverRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): DriverFormDefaults {
    return {
      id: null,
    };
  }
}
