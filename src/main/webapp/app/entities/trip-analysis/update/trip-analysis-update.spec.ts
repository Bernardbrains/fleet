import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { TripAnalysisService } from '../service/trip-analysis.service';
import { ITripAnalysis } from '../trip-analysis.model';

import { TripAnalysisFormService } from './trip-analysis-form.service';
import { TripAnalysisUpdate } from './trip-analysis-update';

describe('TripAnalysis Management Update Component', () => {
  let comp: TripAnalysisUpdate;
  let fixture: ComponentFixture<TripAnalysisUpdate>;
  let activatedRoute: ActivatedRoute;
  let tripAnalysisFormService: TripAnalysisFormService;
  let tripAnalysisService: TripAnalysisService;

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

    fixture = TestBed.createComponent(TripAnalysisUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    tripAnalysisFormService = TestBed.inject(TripAnalysisFormService);
    tripAnalysisService = TestBed.inject(TripAnalysisService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const tripAnalysis: ITripAnalysis = { id: 29509 };

      activatedRoute.data = of({ tripAnalysis });
      comp.ngOnInit();

      expect(comp.tripAnalysis).toEqual(tripAnalysis);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITripAnalysis>();
      const tripAnalysis = { id: 13946 };
      vitest.spyOn(tripAnalysisFormService, 'getTripAnalysis').mockReturnValue(tripAnalysis);
      vitest.spyOn(tripAnalysisService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ tripAnalysis });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(tripAnalysis);
      saveSubject.complete();

      // THEN
      expect(tripAnalysisFormService.getTripAnalysis).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(tripAnalysisService.update).toHaveBeenCalledWith(expect.objectContaining(tripAnalysis));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITripAnalysis>();
      const tripAnalysis = { id: 13946 };
      vitest.spyOn(tripAnalysisFormService, 'getTripAnalysis').mockReturnValue({ id: null });
      vitest.spyOn(tripAnalysisService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ tripAnalysis: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(tripAnalysis);
      saveSubject.complete();

      // THEN
      expect(tripAnalysisFormService.getTripAnalysis).toHaveBeenCalled();
      expect(tripAnalysisService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ITripAnalysis>();
      const tripAnalysis = { id: 13946 };
      vitest.spyOn(tripAnalysisService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ tripAnalysis });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(tripAnalysisService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
