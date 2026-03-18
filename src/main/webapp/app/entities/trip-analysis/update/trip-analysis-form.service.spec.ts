import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../trip-analysis.test-samples';

import { TripAnalysisFormService } from './trip-analysis-form.service';

describe('TripAnalysis Form Service', () => {
  let service: TripAnalysisFormService;

  beforeEach(() => {
    service = TestBed.inject(TripAnalysisFormService);
  });

  describe('Service methods', () => {
    describe('createTripAnalysisFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createTripAnalysisFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            deviationDistance: expect.any(Object),
            deviationTime: expect.any(Object),
            efficiencyScore: expect.any(Object),
            fuelEfficiency: expect.any(Object),
            riskScore: expect.any(Object),
            expectedVsActualScore: expect.any(Object),
          }),
        );
      });

      it('passing ITripAnalysis should create a new form with FormGroup', () => {
        const formGroup = service.createTripAnalysisFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            deviationDistance: expect.any(Object),
            deviationTime: expect.any(Object),
            efficiencyScore: expect.any(Object),
            fuelEfficiency: expect.any(Object),
            riskScore: expect.any(Object),
            expectedVsActualScore: expect.any(Object),
          }),
        );
      });
    });

    describe('getTripAnalysis', () => {
      it('should return NewTripAnalysis for default TripAnalysis initial value', () => {
        const formGroup = service.createTripAnalysisFormGroup(sampleWithNewData);

        const tripAnalysis = service.getTripAnalysis(formGroup);

        expect(tripAnalysis).toMatchObject(sampleWithNewData);
      });

      it('should return NewTripAnalysis for empty TripAnalysis initial value', () => {
        const formGroup = service.createTripAnalysisFormGroup();

        const tripAnalysis = service.getTripAnalysis(formGroup);

        expect(tripAnalysis).toMatchObject({});
      });

      it('should return ITripAnalysis', () => {
        const formGroup = service.createTripAnalysisFormGroup(sampleWithRequiredData);

        const tripAnalysis = service.getTripAnalysis(formGroup);

        expect(tripAnalysis).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ITripAnalysis should not enable id FormControl', () => {
        const formGroup = service.createTripAnalysisFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewTripAnalysis should disable id FormControl', () => {
        const formGroup = service.createTripAnalysisFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
