import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { TrackingDataService } from '../service/tracking-data.service';
import { ITrackingData } from '../tracking-data.model';

import { TrackingDataFormService } from './tracking-data-form.service';
import { TrackingDataUpdate } from './tracking-data-update';

describe('TrackingData Management Update Component', () => {
  let comp: TrackingDataUpdate;
  let fixture: ComponentFixture<TrackingDataUpdate>;
  let activatedRoute: ActivatedRoute;
  let trackingDataFormService: TrackingDataFormService;
  let trackingDataService: TrackingDataService;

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

    fixture = TestBed.createComponent(TrackingDataUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    trackingDataFormService = TestBed.inject(TrackingDataFormService);
    trackingDataService = TestBed.inject(TrackingDataService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const trackingData: ITrackingData = { id: 6860 };

      activatedRoute.data = of({ trackingData });
      comp.ngOnInit();

      expect(comp.trackingData).toEqual(trackingData);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITrackingData>();
      const trackingData = { id: 6669 };
      vitest.spyOn(trackingDataFormService, 'getTrackingData').mockReturnValue(trackingData);
      vitest.spyOn(trackingDataService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ trackingData });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(trackingData);
      saveSubject.complete();

      // THEN
      expect(trackingDataFormService.getTrackingData).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(trackingDataService.update).toHaveBeenCalledWith(expect.objectContaining(trackingData));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ITrackingData>();
      const trackingData = { id: 6669 };
      vitest.spyOn(trackingDataFormService, 'getTrackingData').mockReturnValue({ id: null });
      vitest.spyOn(trackingDataService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ trackingData: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(trackingData);
      saveSubject.complete();

      // THEN
      expect(trackingDataFormService.getTrackingData).toHaveBeenCalled();
      expect(trackingDataService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ITrackingData>();
      const trackingData = { id: 6669 };
      vitest.spyOn(trackingDataService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ trackingData });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(trackingDataService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
