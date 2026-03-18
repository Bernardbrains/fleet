import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../route-point.test-samples';

import { RoutePointFormService } from './route-point-form.service';

describe('RoutePoint Form Service', () => {
  let service: RoutePointFormService;

  beforeEach(() => {
    service = TestBed.inject(RoutePointFormService);
  });

  describe('Service methods', () => {
    describe('createRoutePointFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createRoutePointFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            sequence: expect.any(Object),
            latitude: expect.any(Object),
            longitude: expect.any(Object),
            expectedArrivalTime: expect.any(Object),
          }),
        );
      });

      it('passing IRoutePoint should create a new form with FormGroup', () => {
        const formGroup = service.createRoutePointFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            sequence: expect.any(Object),
            latitude: expect.any(Object),
            longitude: expect.any(Object),
            expectedArrivalTime: expect.any(Object),
          }),
        );
      });
    });

    describe('getRoutePoint', () => {
      it('should return NewRoutePoint for default RoutePoint initial value', () => {
        const formGroup = service.createRoutePointFormGroup(sampleWithNewData);

        const routePoint = service.getRoutePoint(formGroup);

        expect(routePoint).toMatchObject(sampleWithNewData);
      });

      it('should return NewRoutePoint for empty RoutePoint initial value', () => {
        const formGroup = service.createRoutePointFormGroup();

        const routePoint = service.getRoutePoint(formGroup);

        expect(routePoint).toMatchObject({});
      });

      it('should return IRoutePoint', () => {
        const formGroup = service.createRoutePointFormGroup(sampleWithRequiredData);

        const routePoint = service.getRoutePoint(formGroup);

        expect(routePoint).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing IRoutePoint should not enable id FormControl', () => {
        const formGroup = service.createRoutePointFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewRoutePoint should disable id FormControl', () => {
        const formGroup = service.createRoutePointFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
