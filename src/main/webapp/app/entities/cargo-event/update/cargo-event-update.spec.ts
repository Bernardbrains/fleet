import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { ICargoEvent } from '../cargo-event.model';
import { CargoEventService } from '../service/cargo-event.service';

import { CargoEventFormService } from './cargo-event-form.service';
import { CargoEventUpdate } from './cargo-event-update';

describe('CargoEvent Management Update Component', () => {
  let comp: CargoEventUpdate;
  let fixture: ComponentFixture<CargoEventUpdate>;
  let activatedRoute: ActivatedRoute;
  let cargoEventFormService: CargoEventFormService;
  let cargoEventService: CargoEventService;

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

    fixture = TestBed.createComponent(CargoEventUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    cargoEventFormService = TestBed.inject(CargoEventFormService);
    cargoEventService = TestBed.inject(CargoEventService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const cargoEvent: ICargoEvent = { id: 7830 };

      activatedRoute.data = of({ cargoEvent });
      comp.ngOnInit();

      expect(comp.cargoEvent).toEqual(cargoEvent);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICargoEvent>();
      const cargoEvent = { id: 25748 };
      vitest.spyOn(cargoEventFormService, 'getCargoEvent').mockReturnValue(cargoEvent);
      vitest.spyOn(cargoEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargoEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(cargoEvent);
      saveSubject.complete();

      // THEN
      expect(cargoEventFormService.getCargoEvent).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(cargoEventService.update).toHaveBeenCalledWith(expect.objectContaining(cargoEvent));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICargoEvent>();
      const cargoEvent = { id: 25748 };
      vitest.spyOn(cargoEventFormService, 'getCargoEvent').mockReturnValue({ id: null });
      vitest.spyOn(cargoEventService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargoEvent: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(cargoEvent);
      saveSubject.complete();

      // THEN
      expect(cargoEventFormService.getCargoEvent).toHaveBeenCalled();
      expect(cargoEventService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ICargoEvent>();
      const cargoEvent = { id: 25748 };
      vitest.spyOn(cargoEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargoEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(cargoEventService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
