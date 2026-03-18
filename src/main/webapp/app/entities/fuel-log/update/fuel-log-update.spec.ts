import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IFuelLog } from '../fuel-log.model';
import { FuelLogService } from '../service/fuel-log.service';

import { FuelLogFormService } from './fuel-log-form.service';
import { FuelLogUpdate } from './fuel-log-update';

describe('FuelLog Management Update Component', () => {
  let comp: FuelLogUpdate;
  let fixture: ComponentFixture<FuelLogUpdate>;
  let activatedRoute: ActivatedRoute;
  let fuelLogFormService: FuelLogFormService;
  let fuelLogService: FuelLogService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: {
            params: from([{}]),
          },
        },
      ],
    });

    fixture = TestBed.createComponent(FuelLogUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    fuelLogFormService = TestBed.inject(FuelLogFormService);
    fuelLogService = TestBed.inject(FuelLogService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const fuelLog: IFuelLog = { id: 10395 };

      activatedRoute.data = of({ fuelLog });
      comp.ngOnInit();

      expect(comp.fuelLog).toEqual(fuelLog);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IFuelLog>();
      const fuelLog = { id: 32387 };
      vitest.spyOn(fuelLogFormService, 'getFuelLog').mockReturnValue(fuelLog);
      vitest.spyOn(fuelLogService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ fuelLog });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(fuelLog);
      saveSubject.complete();

      // THEN
      expect(fuelLogFormService.getFuelLog).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(fuelLogService.update).toHaveBeenCalledWith(expect.objectContaining(fuelLog));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IFuelLog>();
      const fuelLog = { id: 32387 };
      vitest.spyOn(fuelLogFormService, 'getFuelLog').mockReturnValue({ id: null });
      vitest.spyOn(fuelLogService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ fuelLog: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(fuelLog);
      saveSubject.complete();

      // THEN
      expect(fuelLogFormService.getFuelLog).toHaveBeenCalled();
      expect(fuelLogService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IFuelLog>();
      const fuelLog = { id: 32387 };
      vitest.spyOn(fuelLogService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ fuelLog });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(fuelLogService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
