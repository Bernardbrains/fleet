import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IDoorEvent } from '../door-event.model';
import { DoorEventService } from '../service/door-event.service';

import { DoorEventFormGroup, DoorEventFormService } from './door-event-form.service';

@Component({
  selector: 'jhi-door-event-update',
  templateUrl: './door-event-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class DoorEventUpdate implements OnInit {
  readonly isSaving = signal(false);
  doorEvent: IDoorEvent | null = null;

  protected doorEventService = inject(DoorEventService);
  protected doorEventFormService = inject(DoorEventFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: DoorEventFormGroup = this.doorEventFormService.createDoorEventFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ doorEvent }) => {
      this.doorEvent = doorEvent;
      if (doorEvent) {
        this.updateForm(doorEvent);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const doorEvent = this.doorEventFormService.getDoorEvent(this.editForm);
    if (doorEvent.id === null) {
      this.subscribeToSaveResponse(this.doorEventService.create(doorEvent));
    } else {
      this.subscribeToSaveResponse(this.doorEventService.update(doorEvent));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IDoorEvent | null>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving.set(false);
  }

  protected updateForm(doorEvent: IDoorEvent): void {
    this.doorEvent = doorEvent;
    this.doorEventFormService.resetForm(this.editForm, doorEvent);
  }
}
