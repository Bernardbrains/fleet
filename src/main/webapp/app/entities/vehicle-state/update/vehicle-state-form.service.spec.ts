import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../vehicle-state.test-samples';

import { VehicleStateFormService } from './vehicle-state-form.service';

describe('VehicleState Form Service', () => {
  let service: VehicleStateFormService;

  beforeEach(() => {
    service = TestBed.inject(VehicleStateFormService);
  });

  describe('Service methods', () => {
    describe('createVehicleStateFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createVehicleStateFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            fuelLevel: expect.any(Object),
            engineStatus: expect.any(Object),
            mileage: expect.any(Object),
            temperature: expect.any(Object),
          }),
        );
      });

      it('passing IVehicleState should create a new form with FormGroup', () => {
        const formGroup = service.createVehicleStateFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            timestamp: expect.any(Object),
            fuelLevel: expect.any(Object),
            engineStatus: expect.any(Object),
            mileage: expect.any(Object),
            temperature: expect.any(Object),
          }),
        );
      });
    });

    describe('getVehicleState', () => {
      it('should return NewVehicleState for default VehicleState initial value', () => {
        const formGroup = service.createVehicleStateFormGroup(sampleWithNewData);

        const vehicleState = service.getVehicleState(formGroup);

        expect(vehicleState).toMatchObject(sampleWithNewData);
      });

      it('should return NewVehicleState for empty VehicleState initial value', () => {
        const formGroup = service.createVehicleStateFormGroup();

        const vehicleState = service.getVehicleState(formGroup);

        expect(vehicleState).toMatchObject({});
      });

      it('should return IVehicleState', () => {
        const formGroup = service.createVehicleStateFormGroup(sampleWithRequiredData);

        const vehicleState = service.getVehicleState(formGroup);

        expect(vehicleState).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IVehicleState should not enable id FormControl', () => {
        const formGroup = service.createVehicleStateFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewVehicleState should disable id FormControl', () => {
        const formGroup = service.createVehicleStateFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
