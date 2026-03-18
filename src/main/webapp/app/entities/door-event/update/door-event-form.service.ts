import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IDoorEvent, NewDoorEvent } from '../door-event.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IDoorEvent for edit and NewDoorEventFormGroupInput for create.
 */
type DoorEventFormGroupInput = IDoorEvent | PartialWithRequiredKeyOf<NewDoorEvent>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IDoorEvent | NewDoorEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type DoorEventFormRawValue = FormValueOf<IDoorEvent>;

type NewDoorEventFormRawValue = FormValueOf<NewDoorEvent>;

type DoorEventFormDefaults = Pick<NewDoorEvent, 'id' | 'timestamp' | 'doorOpen'>;

type DoorEventFormGroupContent = {
  id: FormControl<DoorEventFormRawValue['id'] | NewDoorEvent['id']>;
  timestamp: FormControl<DoorEventFormRawValue['timestamp']>;
  doorOpen: FormControl<DoorEventFormRawValue['doorOpen']>;
  location: FormControl<DoorEventFormRawValue['location']>;
};

export type DoorEventFormGroup = FormGroup<DoorEventFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class DoorEventFormService {
  createDoorEventFormGroup(doorEvent?: DoorEventFormGroupInput): DoorEventFormGroup {
    const doorEventRawValue = this.convertDoorEventToDoorEventRawValue({
      ...this.getFormDefaults(),
      ...(doorEvent ?? { id: null }),
    });
    return new FormGroup<DoorEventFormGroupContent>({
      id: new FormControl(
        { value: doorEventRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(doorEventRawValue.timestamp, {
        validators: [Validators.required],
      }),
      doorOpen: new FormControl(doorEventRawValue.doorOpen, {
        validators: [Validators.required],
      }),
      location: new FormControl(doorEventRawValue.location),
    });
  }

  getDoorEvent(form: DoorEventFormGroup): IDoorEvent | NewDoorEvent {
    return this.convertDoorEventRawValueToDoorEvent(form.getRawValue() as DoorEventFormRawValue | NewDoorEventFormRawValue);
  }

  resetForm(form: DoorEventFormGroup, doorEvent: DoorEventFormGroupInput): void {
    const doorEventRawValue = this.convertDoorEventToDoorEventRawValue({ ...this.getFormDefaults(), ...doorEvent });
    form.reset({
      ...doorEventRawValue,
      id: { value: doorEventRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): DoorEventFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
      doorOpen: false,
    };
  }

  private convertDoorEventRawValueToDoorEvent(rawDoorEvent: DoorEventFormRawValue | NewDoorEventFormRawValue): IDoorEvent | NewDoorEvent {
    return {
      ...rawDoorEvent,
      timestamp: dayjs(rawDoorEvent.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertDoorEventToDoorEventRawValue(
    doorEvent: IDoorEvent | (Partial<NewDoorEvent> & DoorEventFormDefaults),
  ): DoorEventFormRawValue | PartialWithRequiredKeyOf<NewDoorEventFormRawValue> {
    return {
      ...doorEvent,
      timestamp: doorEvent.timestamp ? doorEvent.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
