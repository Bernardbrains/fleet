import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../tracking-data.test-samples';

import { TrackingDataFormService } from './tracking-data-form.service';

describe('TrackingData Form Service', () => {
  let service: TrackingDataFormService;

  beforeEach(() => {
    service = TestBed.inject(TrackingDataFormService);
  });

  describe('Service methods', () => {
    describe('createTrackingDataFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createTrackingDataFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            latitude: expect.any(Object),
            longitude: expect.any(Object),
            speed: expect.any(Object),
            heading: expect.any(Object),
            ignitionOn: expect.any(Object),
            odometer: expect.any(Object),
          }),
        );
      });

      it('passing ITrackingData should create a new form with FormGroup', () => {
        const formGroup = service.createTrackingDataFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            latitude: expect.any(Object),
            longitude: expect.any(Object),
            speed: expect.any(Object),
            heading: expect.any(Object),
            ignitionOn: expect.any(Object),
            odometer: expect.any(Object),
          }),
        );
      });
    });

    describe('getTrackingData', () => {
      it('should return NewTrackingData for default TrackingData initial value', () => {
        const formGroup = service.createTrackingDataFormGroup(sampleWithNewData);

        const trackingData = service.getTrackingData(formGroup);

        expect(trackingData).toMatchObject(sampleWithNewData);
      });

      it('should return NewTrackingData for empty TrackingData initial value', () => {
        const formGroup = service.createTrackingDataFormGroup();

        const trackingData = service.getTrackingData(formGroup);

        expect(trackingData).toMatchObject({});
      });

      it('should return ITrackingData', () => {
        const formGroup = service.createTrackingDataFormGroup(sampleWithRequiredData);

        const trackingData = service.getTrackingData(formGroup);

        expect(trackingData).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ITrackingData should not enable id FormControl', () => {
        const formGroup = service.createTrackingDataFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewTrackingData should disable id FormControl', () => {
        const formGroup = service.createTrackingDataFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
