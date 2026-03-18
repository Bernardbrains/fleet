import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ISystemEvent, NewSystemEvent } from '../system-event.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ISystemEvent for edit and NewSystemEventFormGroupInput for create.
 */
type SystemEventFormGroupInput = ISystemEvent | PartialWithRequiredKeyOf<NewSystemEvent>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ISystemEvent | NewSystemEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type SystemEventFormRawValue = FormValueOf<ISystemEvent>;

type NewSystemEventFormRawValue = FormValueOf<NewSystemEvent>;

type SystemEventFormDefaults = Pick<NewSystemEvent, 'id' | 'timestamp'>;

type SystemEventFormGroupContent = {
  id: FormControl<SystemEventFormRawValue['id'] | NewSystemEvent['id']>;
  eventType: FormControl<SystemEventFormRawValue['eventType']>;
  sourceType: FormControl<SystemEventFormRawValue['sourceType']>;
  sourceId: FormControl<SystemEventFormRawValue['sourceId']>;
  timestamp: FormControl<SystemEventFormRawValue['timestamp']>;
  description: FormControl<SystemEventFormRawValue['description']>;
  severity: FormControl<SystemEventFormRawValue['severity']>;
};

export type SystemEventFormGroup = FormGroup<SystemEventFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class SystemEventFormService {
  createSystemEventFormGroup(systemEvent?: SystemEventFormGroupInput): SystemEventFormGroup {
    const systemEventRawValue = this.convertSystemEventToSystemEventRawValue({
      ...this.getFormDefaults(),
      ...(systemEvent ?? { id: null }),
    });
    return new FormGroup<SystemEventFormGroupContent>({
      id: new FormControl(
        { value: systemEventRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      eventType: new FormControl(systemEventRawValue.eventType, {
        validators: [Validators.required],
      }),
      sourceType: new FormControl(systemEventRawValue.sourceType),
      sourceId: new FormControl(systemEventRawValue.sourceId),
      timestamp: new FormControl(systemEventRawValue.timestamp, {
        validators: [Validators.required],
      }),
      description: new FormControl(systemEventRawValue.description),
      severity: new FormControl(systemEventRawValue.severity),
    });
  }

  getSystemEvent(form: SystemEventFormGroup): ISystemEvent | NewSystemEvent {
    return this.convertSystemEventRawValueToSystemEvent(form.getRawValue() as SystemEventFormRawValue | NewSystemEventFormRawValue);
  }

  resetForm(form: SystemEventFormGroup, systemEvent: SystemEventFormGroupInput): void {
    const systemEventRawValue = this.convertSystemEventToSystemEventRawValue({ ...this.getFormDefaults(), ...systemEvent });
    form.reset({
      ...systemEventRawValue,
      id: { value: systemEventRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): SystemEventFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
    };
  }

  private convertSystemEventRawValueToSystemEvent(
    rawSystemEvent: SystemEventFormRawValue | NewSystemEventFormRawValue,
  ): ISystemEvent | NewSystemEvent {
    return {
      ...rawSystemEvent,
      timestamp: dayjs(rawSystemEvent.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertSystemEventToSystemEventRawValue(
    systemEvent: ISystemEvent | (Partial<NewSystemEvent> & SystemEventFormDefaults),
  ): SystemEventFormRawValue | PartialWithRequiredKeyOf<NewSystemEventFormRawValue> {
    return {
      ...systemEvent,
      timestamp: systemEvent.timestamp ? systemEvent.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
