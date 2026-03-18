import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { IDoorEvent } from '../door-event.model';
import { DoorEventService } from '../service/door-event.service';

import { DoorEventFormService } from './door-event-form.service';
import { DoorEventUpdate } from './door-event-update';

describe('DoorEvent Management Update Component', () => {
  let comp: DoorEventUpdate;
  let fixture: ComponentFixture<DoorEventUpdate>;
  let activatedRoute: ActivatedRoute;
  let doorEventFormService: DoorEventFormService;
  let doorEventService: DoorEventService;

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

    fixture = TestBed.createComponent(DoorEventUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    doorEventFormService = TestBed.inject(DoorEventFormService);
    doorEventService = TestBed.inject(DoorEventService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const doorEvent: IDoorEvent = { id: 22272 };

      activatedRoute.data = of({ doorEvent });
      comp.ngOnInit();

      expect(comp.doorEvent).toEqual(doorEvent);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<IDoorEvent>();
      const doorEvent = { id: 25740 };
      vitest.spyOn(doorEventFormService, 'getDoorEvent').mockReturnValue(doorEvent);
      vitest.spyOn(doorEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ doorEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(doorEvent);
      saveSubject.complete();

      // THEN
      expect(doorEventFormService.getDoorEvent).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(doorEventService.update).toHaveBeenCalledWith(expect.objectContaining(doorEvent));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<IDoorEvent>();
      const doorEvent = { id: 25740 };
      vitest.spyOn(doorEventFormService, 'getDoorEvent').mockReturnValue({ id: null });
      vitest.spyOn(doorEventService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ doorEvent: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(doorEvent);
      saveSubject.complete();

      // THEN
      expect(doorEventFormService.getDoorEvent).toHaveBeenCalled();
      expect(doorEventService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<IDoorEvent>();
      const doorEvent = { id: 25740 };
      vitest.spyOn(doorEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ doorEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(doorEventService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
