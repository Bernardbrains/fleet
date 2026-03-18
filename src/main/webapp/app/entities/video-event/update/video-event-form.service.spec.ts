import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../video-event.test-samples';

import { VideoEventFormService } from './video-event-form.service';

describe('VideoEvent Form Service', () => {
  let service: VideoEventFormService;

  beforeEach(() => {
    service = TestBed.inject(VideoEventFormService);
  });

  describe('Service methods', () => {
    describe('createVideoEventFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createVideoEventFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            eventType: expect.any(Object),
            videoUrl: expect.any(Object),
            snapshotUrl: expect.any(Object),
          }),
        );
      });

      it('passing IVideoEvent should create a new form with FormGroup', () => {
        const formGroup = service.createVideoEventFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            eventType: expect.any(Object),
            videoUrl: expect.any(Object),
            snapshotUrl: expect.any(Object),
          }),
        );
      });
    });

    describe('getVideoEvent', () => {
      it('should return NewVideoEvent for default VideoEvent initial value', () => {
        const formGroup = service.createVideoEventFormGroup(sampleWithNewData);

        const videoEvent = service.getVideoEvent(formGroup);

        expect(videoEvent).toMatchObject(sampleWithNewData);
      });

      it('should return NewVideoEvent for empty VideoEvent initial value', () => {
        const formGroup = service.createVideoEventFormGroup();

        const videoEvent = service.getVideoEvent(formGroup);

        expect(videoEvent).toMatchObject({});
      });

      it('should return IVideoEvent', () => {
        const formGroup = service.createVideoEventFormGroup(sampleWithRequiredData);

        const videoEvent = service.getVideoEvent(formGroup);

        expect(videoEvent).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IVideoEvent should not enable id FormControl', () => {
        const formGroup = service.createVideoEventFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewVideoEvent should disable id FormControl', () => {
        const formGroup = service.createVideoEventFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
