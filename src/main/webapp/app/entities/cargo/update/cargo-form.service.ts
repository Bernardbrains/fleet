import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import { ICargo, NewCargo } from '../cargo.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ICargo for edit and NewCargoFormGroupInput for create.
 */
type CargoFormGroupInput = ICargo | PartialWithRequiredKeyOf<NewCargo>;

type CargoFormDefaults = Pick<NewCargo, 'id'>;

type CargoFormGroupContent = {
  id: FormControl<ICargo['id'] | NewCargo['id']>;
  description: FormControl<ICargo['description']>;
  weight: FormControl<ICargo['weight']>;
  volume: FormControl<ICargo['volume']>;
  status: FormControl<ICargo['status']>;
};

export type CargoFormGroup = FormGroup<CargoFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class CargoFormService {
  createCargoFormGroup(cargo?: CargoFormGroupInput): CargoFormGroup {
    const cargoRawValue = {
      ...this.getFormDefaults(),
      ...(cargo ?? { id: null }),
    };
    return new FormGroup<CargoFormGroupContent>({
      id: new FormControl(
        { value: cargoRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      description: new FormControl(cargoRawValue.description),
      weight: new FormControl(cargoRawValue.weight),
      volume: new FormControl(cargoRawValue.volume),
      status: new FormControl(cargoRawValue.status),
    });
  }

  getCargo(form: CargoFormGroup): ICargo | NewCargo {
    return form.getRawValue() as ICargo | NewCargo;
  }

  resetForm(form: CargoFormGroup, cargo: CargoFormGroupInput): void {
    const cargoRawValue = { ...this.getFormDefaults(), ...cargo };
    form.reset({
      ...cargoRawValue,
      id: { value: cargoRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): CargoFormDefaults {
    return {
      id: null,
    };
  }
}
