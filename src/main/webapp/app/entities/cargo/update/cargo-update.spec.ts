import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { ICargo } from '../cargo.model';
import { CargoService } from '../service/cargo.service';

import { CargoFormService } from './cargo-form.service';
import { CargoUpdate } from './cargo-update';

describe('Cargo Management Update Component', () => {
  let comp: CargoUpdate;
  let fixture: ComponentFixture<CargoUpdate>;
  let activatedRoute: ActivatedRoute;
  let cargoFormService: CargoFormService;
  let cargoService: CargoService;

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

    fixture = TestBed.createComponent(CargoUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    cargoFormService = TestBed.inject(CargoFormService);
    cargoService = TestBed.inject(CargoService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const cargo: ICargo = { id: 6864 };

      activatedRoute.data = of({ cargo });
      comp.ngOnInit();

      expect(comp.cargo).toEqual(cargo);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICargo>();
      const cargo = { id: 14560 };
      vitest.spyOn(cargoFormService, 'getCargo').mockReturnValue(cargo);
      vitest.spyOn(cargoService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargo });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(cargo);
      saveSubject.complete();

      // THEN
      expect(cargoFormService.getCargo).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(cargoService.update).toHaveBeenCalledWith(expect.objectContaining(cargo));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ICargo>();
      const cargo = { id: 14560 };
      vitest.spyOn(cargoFormService, 'getCargo').mockReturnValue({ id: null });
      vitest.spyOn(cargoService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargo: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(cargo);
      saveSubject.complete();

      // THEN
      expect(cargoFormService.getCargo).toHaveBeenCalled();
      expect(cargoService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ICargo>();
      const cargo = { id: 14560 };
      vitest.spyOn(cargoService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ cargo });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(cargoService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
