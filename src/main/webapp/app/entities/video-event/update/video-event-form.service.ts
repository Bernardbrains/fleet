import { Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';

import dayjs from 'dayjs/esm';

import { DATE_TIME_FORMAT } from 'app/config/input.constants';
import { IVideoEvent, NewVideoEvent } from '../video-event.model';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IVideoEvent for edit and NewVideoEventFormGroupInput for create.
 */
type VideoEventFormGroupInput = IVideoEvent | PartialWithRequiredKeyOf<NewVideoEvent>;

/**
 * Type that converts some properties for forms.
 */
type FormValueOf<T extends IVideoEvent | NewVideoEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

type VideoEventFormRawValue = FormValueOf<IVideoEvent>;

type NewVideoEventFormRawValue = FormValueOf<NewVideoEvent>;

type VideoEventFormDefaults = Pick<NewVideoEvent, 'id' | 'timestamp'>;

type VideoEventFormGroupContent = {
  id: FormControl<VideoEventFormRawValue['id'] | NewVideoEvent['id']>;
  timestamp: FormControl<VideoEventFormRawValue['timestamp']>;
  eventType: FormControl<VideoEventFormRawValue['eventType']>;
  videoUrl: FormControl<VideoEventFormRawValue['videoUrl']>;
  snapshotUrl: FormControl<VideoEventFormRawValue['snapshotUrl']>;
};

export type VideoEventFormGroup = FormGroup<VideoEventFormGroupContent>;

@Injectable({ providedIn: 'root' })
export class VideoEventFormService {
  createVideoEventFormGroup(videoEvent?: VideoEventFormGroupInput): VideoEventFormGroup {
    const videoEventRawValue = this.convertVideoEventToVideoEventRawValue({
      ...this.getFormDefaults(),
      ...(videoEvent ?? { id: null }),
    });
    return new FormGroup<VideoEventFormGroupContent>({
      id: new FormControl(
        { value: videoEventRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ),
      timestamp: new FormControl(videoEventRawValue.timestamp, {
        validators: [Validators.required],
      }),
      eventType: new FormControl(videoEventRawValue.eventType),
      videoUrl: new FormControl(videoEventRawValue.videoUrl),
      snapshotUrl: new FormControl(videoEventRawValue.snapshotUrl),
    });
  }

  getVideoEvent(form: VideoEventFormGroup): IVideoEvent | NewVideoEvent {
    return this.convertVideoEventRawValueToVideoEvent(form.getRawValue() as VideoEventFormRawValue | NewVideoEventFormRawValue);
  }

  resetForm(form: VideoEventFormGroup, videoEvent: VideoEventFormGroupInput): void {
    const videoEventRawValue = this.convertVideoEventToVideoEventRawValue({ ...this.getFormDefaults(), ...videoEvent });
    form.reset({
      ...videoEventRawValue,
      id: { value: videoEventRawValue.id, disabled: true },
    });
  }

  private getFormDefaults(): VideoEventFormDefaults {
    const currentTime = dayjs();

    return {
      id: null,
      timestamp: currentTime,
    };
  }

  private convertVideoEventRawValueToVideoEvent(
    rawVideoEvent: VideoEventFormRawValue | NewVideoEventFormRawValue,
  ): IVideoEvent | NewVideoEvent {
    return {
      ...rawVideoEvent,
      timestamp: dayjs(rawVideoEvent.timestamp, DATE_TIME_FORMAT),
    };
  }

  private convertVideoEventToVideoEventRawValue(
    videoEvent: IVideoEvent | (Partial<NewVideoEvent> & VideoEventFormDefaults),
  ): VideoEventFormRawValue | PartialWithRequiredKeyOf<NewVideoEventFormRawValue> {
    return {
      ...videoEvent,
      timestamp: videoEvent.timestamp ? videoEvent.timestamp.format(DATE_TIME_FORMAT) : undefined,
    };
  }
}
