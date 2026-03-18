import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../cargo-event.test-samples';

import { CargoEventFormService } from './cargo-event-form.service';

describe('CargoEvent Form Service', () => {
  let service: CargoEventFormService;

  beforeEach(() => {
    service = TestBed.inject(CargoEventFormService);
  });

  describe('Service methods', () => {
    describe('createCargoEventFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createCargoEventFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            type: expect.any(Object),
            quantityChange: expect.any(Object),
            location: expect.any(Object),
          }),
        );
      });

      it('passing ICargoEvent should create a new form with FormGroup', () => {
        const formGroup = service.createCargoEventFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            type: expect.any(Object),
            quantityChange: expect.any(Object),
            location: expect.any(Object),
          }),
        );
      });
    });

    describe('getCargoEvent', () => {
      it('should return NewCargoEvent for default CargoEvent initial value', () => {
        const formGroup = service.createCargoEventFormGroup(sampleWithNewData);

        const cargoEvent = service.getCargoEvent(formGroup);

        expect(cargoEvent).toMatchObject(sampleWithNewData);
      });

      it('should return NewCargoEvent for empty CargoEvent initial value', () => {
        const formGroup = service.createCargoEventFormGroup();

        const cargoEvent = service.getCargoEvent(formGroup);

        expect(cargoEvent).toMatchObject({});
      });

      it('should return ICargoEvent', () => {
        const formGroup = service.createCargoEventFormGroup(sampleWithRequiredData);

        const cargoEvent = service.getCargoEvent(formGroup);

        expect(cargoEvent).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ICargoEvent should not enable id FormControl', () => {
        const formGroup = service.createCargoEventFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewCargoEvent should disable id FormControl', () => {
        const formGroup = service.createCargoEventFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
