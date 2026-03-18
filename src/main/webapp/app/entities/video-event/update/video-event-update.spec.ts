import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { VideoEventService } from '../service/video-event.service';
import { IVideoEvent } from '../video-event.model';

import { VideoEventFormService } from './video-event-form.service';
import { VideoEventUpdate } from './video-event-update';

describe('VideoEvent Management Update Component', () => {
  let comp: VideoEventUpdate;
  let fixture: ComponentFixture<VideoEventUpdate>;
  let activatedRoute: ActivatedRoute;
  let videoEventFormService: VideoEventFormService;
  let videoEventService: VideoEventService;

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

    fixture = TestBed.createComponent(VideoEventUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    videoEventFormService = TestBed.inject(VideoEventFormService);
    videoEventService = TestBed.inject(VideoEventService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const videoEvent: IVideoEvent = { id: 17091 };

      activatedRoute.data = of({ videoEvent });
      comp.ngOnInit();

      expect(comp.videoEvent).toEqual(videoEvent);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IVideoEvent>();
      const videoEvent = { id: 21144 };
      vitest.spyOn(videoEventFormService, 'getVideoEvent').mockReturnValue(videoEvent);
      vitest.spyOn(videoEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ videoEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(videoEvent);
      saveSubject.complete();

      // THEN
      expect(videoEventFormService.getVideoEvent).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(videoEventService.update).toHaveBeenCalledWith(expect.objectContaining(videoEvent));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IVideoEvent>();
      const videoEvent = { id: 21144 };
      vitest.spyOn(videoEventFormService, 'getVideoEvent').mockReturnValue({ id: null });
      vitest.spyOn(videoEventService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ videoEvent: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(videoEvent);
      saveSubject.complete();

      // THEN
      expect(videoEventFormService.getVideoEvent).toHaveBeenCalled();
      expect(videoEventService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IVideoEvent>();
      const videoEvent = { id: 21144 };
      vitest.spyOn(videoEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ videoEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(videoEventService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
