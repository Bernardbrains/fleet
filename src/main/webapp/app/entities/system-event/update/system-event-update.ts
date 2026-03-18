import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { EventSourceType } from 'app/entities/enumerations/event-source-type.model';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { SystemEventService } from '../service/system-event.service';
import { ISystemEvent } from '../system-event.model';

import { SystemEventFormGroup, SystemEventFormService } from './system-event-form.service';

@Component({
  selector: 'jhi-system-event-update',
  templateUrl: './system-event-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class SystemEventUpdate implements OnInit {
  readonly isSaving = signal(false);
  systemEvent: ISystemEvent | null = null;
  eventSourceTypeValues = Object.keys(EventSourceType);

  protected systemEventService = inject(SystemEventService);
  protected systemEventFormService = inject(SystemEventFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: SystemEventFormGroup = this.systemEventFormService.createSystemEventFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ systemEvent }) => {
      this.systemEvent = systemEvent;
      if (systemEvent) {
        this.updateForm(systemEvent);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const systemEvent = this.systemEventFormService.getSystemEvent(this.editForm);
    if (systemEvent.id === null) {
      this.subscribeToSaveResponse(this.systemEventService.create(systemEvent));
    } else {
      this.subscribeToSaveResponse(this.systemEventService.update(systemEvent));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ISystemEvent | null>): void {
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

  protected updateForm(systemEvent: ISystemEvent): void {
    this.systemEvent = systemEvent;
    this.systemEventFormService.resetForm(this.editForm, systemEvent);
  }
}
