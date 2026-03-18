import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../door-event.test-samples';

import { DoorEventFormService } from './door-event-form.service';

describe('DoorEvent Form Service', () => {
  let service: DoorEventFormService;

  beforeEach(() => {
    service = TestBed.inject(DoorEventFormService);
  });

  describe('Service methods', () => {
    describe('createDoorEventFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createDoorEventFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            doorOpen: expect.any(Object),
            location: expect.any(Object),
          }),
        );
      });

      it('passing IDoorEvent should create a new form with FormGroup', () => {
        const formGroup = service.createDoorEventFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            doorOpen: expect.any(Object),
            location: expect.any(Object),
          }),
        );
      });
    });

    describe('getDoorEvent', () => {
      it('should return NewDoorEvent for default DoorEvent initial value', () => {
        const formGroup = service.createDoorEventFormGroup(sampleWithNewData);

        const doorEvent = service.getDoorEvent(formGroup);

        expect(doorEvent).toMatchObject(sampleWithNewData);
      });

      it('should return NewDoorEvent for empty DoorEvent initial value', () => {
        const formGroup = service.createDoorEventFormGroup();

        const doorEvent = service.getDoorEvent(formGroup);

        expect(doorEvent).toMatchObject({});
      });

      it('should return IDoorEvent', () => {
        const formGroup = service.createDoorEventFormGroup(sampleWithRequiredData);

        const doorEvent = service.getDoorEvent(formGroup);

        expect(doorEvent).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IDoorEvent should not enable id FormControl', () => {
        const formGroup = service.createDoorEventFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewDoorEvent should disable id FormControl', () => {
        const formGroup = service.createDoorEventFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
