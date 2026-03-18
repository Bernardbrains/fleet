import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ICargoEvent, NewCargoEvent } from '../cargo-event.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ICargoEvent for edit and NewCargoEventFormGroupInput for create.
 */
type CargoEventFormGroupInput = ICargoEvent | PartialWithRequiredKeyOf<NewCargoEvent>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ICargoEvent | NewCargoEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type CargoEventFormRawValue = FormValueOf<ICargoEvent>;

type NewCargoEventFormRawValue = FormValueOf<NewCargoEvent>;

type CargoEventFormDefaults = Pick<NewCargoEvent, 'id' | 'timestamp'>;

type CargoEventFormGroupContent = {
  id: FormControl<CargoEventFormRawValue['id'] | NewCargoEvent['id']>;
  timestamp: FormControl<CargoEventFormRawValue['timestamp']>;
  type: FormControl<CargoEventFormRawValue['type']>;
  quantityChange: FormControl<CargoEventFormRawValue['quantityChange']>;
  location: FormControl<CargoEventFormRawValue['location']>;
};

export type CargoEventFormGroup = FormGroup<CargoEventFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class CargoEventFormService {
  createCargoEventFormGroup(cargoEvent?: CargoEventFormGroupInput): CargoEventFormGroup {
    const cargoEventRawValue = this.convertCargoEventToCargoEventRawValue({
      ...this.getFormDefaults(),
      ...(cargoEvent ?? { id: null }),
    });
    return new FormGroup<CargoEventFormGroupContent>({
      id: new FormControl(
        { value: cargoEventRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(cargoEventRawValue.timestamp, {
        validators: [Validators.required],
      }),
      type: new FormControl(cargoEventRawValue.type, {
        validators: [Validators.required],
      }),
      quantityChange: new FormControl(cargoEventRawValue.quantityChange),
      location: new FormControl(cargoEventRawValue.location),
    });
  }

  getCargoEvent(form: CargoEventFormGroup): ICargoEvent | NewCargoEvent {
    return this.convertCargoEventRawValueToCargoEvent(form.getRawValue() as CargoEventFormRawValue | NewCargoEventFormRawValue);
  }

  resetForm(form: CargoEventFormGroup, cargoEvent: CargoEventFormGroupInput): void {
    const cargoEventRawValue = this.convertCargoEventToCargoEventRawValue({ ...this.getFormDefaults(), ...cargoEvent });
    form.reset({
      ...cargoEventRawValue,
      id: { value: cargoEventRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): CargoEventFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
    };
  }

  private convertCargoEventRawValueToCargoEvent(
    rawCargoEvent: CargoEventFormRawValue | NewCargoEventFormRawValue,
  ): ICargoEvent | NewCargoEvent {
    return {
      ...rawCargoEvent,
      timestamp: dayjs(rawCargoEvent.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertCargoEventToCargoEventRawValue(
    cargoEvent: ICargoEvent | (Partial<NewCargoEvent> & CargoEventFormDefaults),
  ): CargoEventFormRawValue | PartialWithRequiredKeyOf<NewCargoEventFormRawValue> {
    return {
      ...cargoEvent,
      timestamp: cargoEvent.timestamp ? cargoEvent.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
