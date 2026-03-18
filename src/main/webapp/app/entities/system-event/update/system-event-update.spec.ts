import { beforeEach, describe, expect, it, vitest } from 'vitest';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';

import { TranslateModule } from '@ngx-translate/core';
import { Subject, from, of } from 'rxjs';

import { SystemEventService } from '../service/system-event.service';
import { ISystemEvent } from '../system-event.model';

import { SystemEventFormService } from './system-event-form.service';
import { SystemEventUpdate } from './system-event-update';

describe('SystemEvent Management Update Component', () => {
  let comp: SystemEventUpdate;
  let fixture: ComponentFixture<SystemEventUpdate>;
  let activatedRoute: ActivatedRoute;
  let systemEventFormService: SystemEventFormService;
  let systemEventService: SystemEventService;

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

    fixture = TestBed.createComponent(SystemEventUpdate);
    activatedRoute = TestBed.inject(ActivatedRoute);
    systemEventFormService = TestBed.inject(SystemEventFormService);
    systemEventService = TestBed.inject(SystemEventService);

    comp = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    it('should update editForm', () => {
      const systemEvent: ISystemEvent = { id: 30830 };

      activatedRoute.data = of({ systemEvent });
      comp.ngOnInit();

      expect(comp.systemEvent).toEqual(systemEvent);
    });
  });

  describe('save', () => {
    it('should call update service on save for existing entity', () => {
      // GIVEN
      const saveSubject = new Subject<ISystemEvent>();
      const systemEvent = { id: 22954 };
      vitest.spyOn(systemEventFormService, 'getSystemEvent').mockReturnValue(systemEvent);
      vitest.spyOn(systemEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ systemEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(systemEvent);
      saveSubject.complete();

      // THEN
      expect(systemEventFormService.getSystemEvent).toHaveBeenCalled();
      expect(comp.previousState).toHaveBeenCalled();
      expect(systemEventService.update).toHaveBeenCalledWith(expect.objectContaining(systemEvent));
      expect(comp.isSaving()).toEqual(false);
    });

    it('should call create service on save for new entity', () => {
      // GIVEN
      const saveSubject = new Subject<ISystemEvent>();
      const systemEvent = { id: 22954 };
      vitest.spyOn(systemEventFormService, 'getSystemEvent').mockReturnValue({ id: null });
      vitest.spyOn(systemEventService, 'create').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ systemEvent: null });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.next(systemEvent);
      saveSubject.complete();

      // THEN
      expect(systemEventFormService.getSystemEvent).toHaveBeenCalled();
      expect(systemEventService.create).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).toHaveBeenCalled();
    });

    it('should set isSaving to false on error', () => {
      // GIVEN
      const saveSubject = new Subject<ISystemEvent>();
      const systemEvent = { id: 22954 };
      vitest.spyOn(systemEventService, 'update').mockReturnValue(saveSubject);
      vitest.spyOn(comp, 'previousState');
      activatedRoute.data = of({ systemEvent });
      comp.ngOnInit();

      // WHEN
      comp.save();
      expect(comp.isSaving()).toEqual(true);
      saveSubject.error('This is an error!');

      // THEN
      expect(systemEventService.update).toHaveBeenCalled();
      expect(comp.isSaving()).toEqual(false);
      expect(comp.previousState).not.toHaveBeenCalled();
    });
  });
});
