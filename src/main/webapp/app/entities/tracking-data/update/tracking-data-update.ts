import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { TrackingDataService } from '../service/tracking-data.service';
import { ITrackingData } from '../tracking-data.model';

import { TrackingDataFormGroup, TrackingDataFormService } from './tracking-data-form.service';

@Component({
  selector: 'jhi-tracking-data-update',
  templateUrl: './tracking-data-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class TrackingDataUpdate implements OnInit {
  readonly isSaving = signal(false);
  trackingData: ITrackingData | null = null;

  protected trackingDataService = inject(TrackingDataService);
  protected trackingDataFormService = inject(TrackingDataFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: TrackingDataFormGroup = this.trackingDataFormService.createTrackingDataFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ trackingData }) => {
      this.trackingData = trackingData;
      if (trackingData) {
        this.updateForm(trackingData);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const trackingData = this.trackingDataFormService.getTrackingData(this.editForm);
    if (trackingData.id === null) {
      this.subscribeToSaveResponse(this.trackingDataService.create(trackingData));
    } else {
      this.subscribeToSaveResponse(this.trackingDataService.update(trackingData));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ITrackingData | null>): void {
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

  protected updateForm(trackingData: ITrackingData): void {
    this.trackingData = trackingData;
    this.trackingDataFormService.resetForm(this.editForm, trackingData);
  }
}
