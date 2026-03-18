import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IRoutePoint } from '../route-point.model';
import { RoutePointService } from '../service/route-point.service';

import { RoutePointFormService } from './route-point-form.service';
import { RoutePointUpdate } from './route-point-update';

describe('RoutePoint Management Update Component', () => {
  let comp: RoutePointUpdate;
  let fixture: ComponentFixture<RoutePointUpdate>;
  let activatedRoute: ActivatedRoute;
  let routePointFormService: RoutePointFormService;
  let routePointService: RoutePointService;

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

    fixture = TestBed.createComponent(RoutePointUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    routePointFormService = TestBed.inject(RoutePointFormService);
    routePointService = TestBed.inject(RoutePointService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const routePoint: IRoutePoint = { id: 29514 };

      activatedRoute.data = of({ routePoint });
      comp.ngOnInit();

      expect(comp.routePoint).toEqual(routePoint);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IRoutePoint>();
      const routePoint = { id: 7464 };
      vitest.spyOn(routePointFormService, 'getRoutePoint').mockReturnValue(routePoint);
      vitest.spyOn(routePointService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ routePoint });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(routePoint);
      saveSubject.complete();

      // THEN
      expect(routePointFormService.getRoutePoint).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(routePointService.update).toHaveBeenCalledWith(expect.objectContaining(routePoint));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IRoutePoint>();
      const routePoint = { id: 7464 };
      vitest.spyOn(routePointFormService, 'getRoutePoint').mockReturnValue({ id: null });
      vitest.spyOn(routePointService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ routePoint: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(routePoint);
      saveSubject.complete();

      // THEN
      expect(routePointFormService.getRoutePoint).toHaveBeenCalled();
      expect(routePointService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IRoutePoint>();
      const routePoint = { id: 7464 };
      vitest.spyOn(routePointService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ routePoint });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(routePointService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
