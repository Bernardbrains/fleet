import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { VehicleStateService } from '../service/vehicle-state.service';
import { IVehicleState } from '../vehicle-state.model';

import { VehicleStateFormService } from './vehicle-state-form.service';
import { VehicleStateUpdate } from './vehicle-state-update';

describe('VehicleState Management Update Component', () => {
  let comp: VehicleStateUpdate;
  let fixture: ComponentFixture<VehicleStateUpdate>;
  let activatedRoute: ActivatedRoute;
  let vehicleStateFormService: VehicleStateFormService;
  let vehicleStateService: VehicleStateService;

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

    fixture = TestBed.createComponent(VehicleStateUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    vehicleStateFormService = TestBed.inject(VehicleStateFormService);
    vehicleStateService = TestBed.inject(VehicleStateService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const vehicleState: IVehicleState = { id: 9796 };

      activatedRoute.data = of({ vehicleState });
      comp.ngOnInit();

      expect(comp.vehicleState).toEqual(vehicleState);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IVehicleState>();
      const vehicleState = { id: 16785 };
      vitest.spyOn(vehicleStateFormService, 'getVehicleState').mockReturnValue(vehicleState);
      vitest.spyOn(vehicleStateService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ vehicleState });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(vehicleState);
      saveSubject.complete();

      // THEN
      expect(vehicleStateFormService.getVehicleState).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(vehicleStateService.update).toHaveBeenCalledWith(expect.objectContaining(vehicleState));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IVehicleState>();
      const vehicleState = { id: 16785 };
      vitest.spyOn(vehicleStateFormService, 'getVehicleState').mockReturnValue({ id: null });
      vitest.spyOn(vehicleStateService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ vehicleState: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(vehicleState);
      saveSubject.complete();

      // THEN
      expect(vehicleStateFormService.getVehicleState).toHaveBeenCalled();
      expect(vehicleStateService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IVehicleState>();
      const vehicleState = { id: 16785 };
      vitest.spyOn(vehicleStateService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ vehicleState });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(vehicleStateService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
