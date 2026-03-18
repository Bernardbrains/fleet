import { beforeEach, describe, expect, it } from 'vitest';
import { TestBed } from '@angular/core/testing';

import { sampleWithNewData, sampleWithRequiredData } from '../system-event.test-samples';

import { SystemEventFormService } from './system-event-form.service';

describe('SystemEvent Form Service', () => {
  let service: SystemEventFormService;

  beforeEach(() => {
    service = TestBed.inject(SystemEventFormService);
  });

  describe('Service methods', () => {
    describe('createSystemEventFormGroup', () => {
      it('should create a new form with FormControl', () => {
        const formGroup = service.createSystemEventFormGroup();

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            eventType: expect.any(Object),
            sourceType: expect.any(Object),
            sourceId: expect.any(Object),
            timestamp: expect.any(Object),
            description: expect.any(Object),
            severity: expect.any(Object),
          }),
        );
      });

      it('passing ISystemEvent should create a new form with FormGroup', () => {
        const formGroup = service.createSystemEventFormGroup(sampleWithRequiredData);

        expect(formGroup.controls).toEqual(
          expect.objectContaining({
            id: expect.any(Object),
            eventType: expect.any(Object),
            sourceType: expect.any(Object),
            sourceId: expect.any(Object),
            timestamp: expect.any(Object),
            description: expect.any(Object),
            severity: expect.any(Object),
          }),
        );
      });
    });

    describe('getSystemEvent', () => {
      it('should return NewSystemEvent for default SystemEvent initial value', () => {
        const formGroup = service.createSystemEventFormGroup(sampleWithNewData);

        const systemEvent = service.getSystemEvent(formGroup);

        expect(systemEvent).toMatchObject(sampleWithNewData);
      });

      it('should return NewSystemEvent for empty SystemEvent initial value', () => {
        const formGroup = service.createSystemEventFormGroup();

        const systemEvent = service.getSystemEvent(formGroup);

        expect(systemEvent).toMatchObject({});
      });

      it('should return ISystemEvent', () => {
        const formGroup = service.createSystemEventFormGroup(sampleWithRequiredData);

        const systemEvent = service.getSystemEvent(formGroup);

        expect(systemEvent).toMatchObject(sampleWithRequiredData);
      });
    });

    describe('resetForm', () => {
      it('passing ISystemEvent should not enable id FormControl', () => {
        const formGroup = service.createSystemEventFormGroup();
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, sampleWithRequiredData);

        expect(formGroup.controls.id.disabled).toBe(true);
      });

      it('passing NewSystemEvent should disable id FormControl', () => {
        const formGroup = service.createSystemEventFormGroup(sampleWithRequiredData);
        expect(formGroup.controls.id.disabled).toBe(true);

        service.resetForm(formGroup, { id: null });

        expect(formGroup.controls.id.disabled).toBe(true);
      });
    });
  });
});
