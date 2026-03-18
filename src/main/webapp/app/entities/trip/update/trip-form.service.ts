import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ITrip, NewTrip } from '../trip.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITrip for edit and NewTripFormGroupInput for create.
 */
type TripFormGroupInput = ITrip | PartialWithRequiredKeyOf<NewTrip>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ITrip | NewTrip> = Omit<T, 'plannedStartTime' | 'plannedEndTime' | 'actualStartTime' | 'actualEndTime'> & {
  plannedStartTime?: string | null;
  plannedEndTime?: string | null;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
};

type TripFormRawValue = FormValueOf<ITrip>;

type NewTripFormRawValue = FormValueOf<NewTrip>;

type TripFormDefaults = Pick<NewTrip, 'id' | 'plannedStartTime' | 'plannedEndTime' | 'actualStartTime' | 'actualEndTime'>;

type TripFormGroupContent = {
  id: FormControl<TripFormRawValue['id'] | NewTrip['id']>;
  name: FormControl<TripFormRawValue['name']>;
  origin: FormControl<TripFormRawValue['origin']>;
  destination: FormControl<TripFormRawValue['destination']>;
  plannedStartTime: FormControl<TripFormRawValue['plannedStartTime']>;
  plannedEndTime: FormControl<TripFormRawValue['plannedEndTime']>;
  actualStartTime: FormControl<TripFormRawValue['actualStartTime']>;
  actualEndTime: FormControl<TripFormRawValue['actualEndTime']>;
  expectedDistance: FormControl<TripFormRawValue['expectedDistance']>;
  actualDistance: FormControl<TripFormRawValue['actualDistance']>;
  expectedDuration: FormControl<TripFormRawValue['expectedDuration']>;
  actualDuration: FormControl<TripFormRawValue['actualDuration']>;
  status: FormControl<TripFormRawValue['status']>;
};

export type TripFormGroup = FormGroup<TripFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class TripFormService {
  createTripFormGroup(trip?: TripFormGroupInput): TripFormGroup {
    const tripRawValue = this.convertTripToTripRawValue({
      ...this.getFormDefaults(),
      ...(trip ?? { id: null }),
    });
    return new FormGroup<TripFormGroupContent>({
      id: new FormControl(
        { value: tripRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      name: new FormControl(tripRawValue.name),
      origin: new FormControl(tripRawValue.origin, {
        validators: [Validators.required],
      }),
      destination: new FormControl(tripRawValue.destination, {
        validators: [Validators.required],
      }),
      plannedStartTime: new FormControl(tripRawValue.plannedStartTime),
      plannedEndTime: new FormControl(tripRawValue.plannedEndTime),
      actualStartTime: new FormControl(tripRawValue.actualStartTime),
      actualEndTime: new FormControl(tripRawValue.actualEndTime),
      expectedDistance: new FormControl(tripRawValue.expectedDistance),
      actualDistance: new FormControl(tripRawValue.actualDistance),
      expectedDuration: new FormControl(tripRawValue.expectedDuration),
      actualDuration: new FormControl(tripRawValue.actualDuration),
      status: new FormControl(tripRawValue.status),
    });
  }

  getTrip(form: TripFormGroup): ITrip | NewTrip {
    return this.convertTripRawValueToTrip(form.getRawValue() as TripFormRawValue | NewTripFormRawValue);
  }

  resetForm(form: TripFormGroup, trip: TripFormGroupInput): void {
    const tripRawValue = this.convertTripToTripRawValue({ ...this.getFormDefaults(), ...trip });
    form.reset({
      ...tripRawValue,
      id: { value: tripRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): TripFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      plannedStartTime: currentTime,
      plannedEndTime: currentTime,
      actualStartTime: currentTime,
      actualEndTime: currentTime,
    };
  }

  private convertTripRawValueToTrip(rawTrip: TripFormRawValue | NewTripFormRawValue): ITrip | NewTrip {
    return {
      ...rawTrip,
      plannedStartTime: dayjs(rawTrip.plannedStartTime, DATE_TIME_FORMAT),
      plannedEndTime: dayjs(rawTrip.plannedEndTime, DATE_TIME_FORMAT),
      actualStartTime: dayjs(rawTrip.actualStartTime, DATE_TIME_FORMAT),
      actualEndTime: dayjs(rawTrip.actualEndTime, DATE_TIME_FORMAT),
    };
  }

  private convertTripToTripRawValue(
    trip: ITrip | (Partial<NewTrip> & TripFormDefaults),
  ): TripFormRawValue | PartialWithRequiredKeyOf<NewTripFormRawValue> {
    return {
      ...trip,
      plannedStartTime: trip.plannedStartTime ? trip.plannedStartTime.format(DATE_TIME_FORMAT) : undefined,
      plannedEndTime: trip.plannedEndTime ? trip.plannedEndTime.format(DATE_TIME_FORMAT) : undefined,
      actualStartTime: trip.actualStartTime ? trip.actualStartTime.format(DATE_TIME_FORMAT) : undefined,
      actualEndTime: trip.actualEndTime ? trip.actualEndTime.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
