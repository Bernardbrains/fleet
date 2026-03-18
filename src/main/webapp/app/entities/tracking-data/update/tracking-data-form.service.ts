import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { ITrackingData, NewTrackingData } from '../tracking-data.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITrackingData for edit and NewTrackingDataFormGroupInput for create.
 */
type TrackingDataFormGroupInput = ITrackingData | PartialWithRequiredKeyOf<NewTrackingData>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends ITrackingData | NewTrackingData> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type TrackingDataFormRawValue = FormValueOf<ITrackingData>;

type NewTrackingDataFormRawValue = FormValueOf<NewTrackingData>;

type TrackingDataFormDefaults = Pick<NewTrackingData, 'id' | 'timestamp' | 'ignitionOn'>;

type TrackingDataFormGroupContent = {
  id: FormControl<TrackingDataFormRawValue['id'] | NewTrackingData['id']>;
  timestamp: FormControl<TrackingDataFormRawValue['timestamp']>;
  latitude: FormControl<TrackingDataFormRawValue['latitude']>;
  longitude: FormControl<TrackingDataFormRawValue['longitude']>;
  speed: FormControl<TrackingDataFormRawValue['speed']>;
  heading: FormControl<TrackingDataFormRawValue['heading']>;
  ignitionOn: FormControl<TrackingDataFormRawValue['ignitionOn']>;
  odometer: FormControl<TrackingDataFormRawValue['odometer']>;
};

export type TrackingDataFormGroup = FormGroup<TrackingDataFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class TrackingDataFormService {
  createTrackingDataFormGroup(trackingData?: TrackingDataFormGroupInput): TrackingDataFormGroup {
    const trackingDataRawValue = this.convertTrackingDataToTrackingDataRawValue({
      ...this.getFormDefaults(),
      ...(trackingData ?? { id: null }),
    });
    return new FormGroup<TrackingDataFormGroupContent>({
      id: new FormControl(
        { value: trackingDataRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(trackingDataRawValue.timestamp, {
        validators: [Validators.required],
      }),
      latitude: new FormControl(trackingDataRawValue.latitude, {
        validators: [Validators.required],
      }),
      longitude: new FormControl(trackingDataRawValue.longitude, {
        validators: [Validators.required],
      }),
      speed: new FormControl(trackingDataRawValue.speed),
      heading: new FormControl(trackingDataRawValue.heading),
      ignitionOn: new FormControl(trackingDataRawValue.ignitionOn),
      odometer: new FormControl(trackingDataRawValue.odometer),
    });
  }

  getTrackingData(form: TrackingDataFormGroup): ITrackingData | NewTrackingData {
    return this.convertTrackingDataRawValueToTrackingData(form.getRawValue() as TrackingDataFormRawValue | NewTrackingDataFormRawValue);
  }

  resetForm(form: TrackingDataFormGroup, trackingData: TrackingDataFormGroupInput): void {
    const trackingDataRawValue = this.convertTrackingDataToTrackingDataRawValue({ ...this.getFormDefaults(), ...trackingData });
    form.reset({
      ...trackingDataRawValue,
      id: { value: trackingDataRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): TrackingDataFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
      ignitionOn: false,
    };
  }

  private convertTrackingDataRawValueToTrackingData(
    rawTrackingData: TrackingDataFormRawValue | NewTrackingDataFormRawValue,
  ): ITrackingData | NewTrackingData {
    return {
      ...rawTrackingData,
      timestamp: dayjs(rawTrackingData.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertTrackingDataToTrackingDataRawValue(
    trackingData: ITrackingData | (Partial<NewTrackingData> & TrackingDataFormDefaults),
  ): TrackingDataFormRawValue | PartialWithRequiredKeyOf<NewTrackingDataFormRawValue> {
    return {
      ...trackingData,
      timestamp: trackingData.timestamp ? trackingData.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
