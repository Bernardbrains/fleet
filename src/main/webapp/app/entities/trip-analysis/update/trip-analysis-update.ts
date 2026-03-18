import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { TripAnalysisService } from '../service/trip-analysis.service';
import { ITripAnalysis } from '../trip-analysis.model';

import { TripAnalysisFormGroup, TripAnalysisFormService } from './trip-analysis-form.service';

@Component({
  selector: 'jhi-trip-analysis-update',
  templateUrl: './trip-analysis-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class TripAnalysisUpdate implements OnInit {
  readonly isSaving = signal(false);
  tripAnalysis: ITripAnalysis | null = null;

  protected tripAnalysisService = inject(TripAnalysisService);
  protected tripAnalysisFormService = inject(TripAnalysisFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: TripAnalysisFormGroup = this.tripAnalysisFormService.createTripAnalysisFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ tripAnalysis }) => {
      this.tripAnalysis = tripAnalysis;
      if (tripAnalysis) {
        this.updateForm(tripAnalysis);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const tripAnalysis = this.tripAnalysisFormService.getTripAnalysis(this.editForm);
    if (tripAnalysis.id === null) {
      this.subscribeToSaveResponse(this.tripAnalysisService.create(tripAnalysis));
    } else {
      this.subscribeToSaveResponse(this.tripAnalysisService.update(tripAnalysis));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ITripAnalysis | null>): void {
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

  protected updateForm(tripAnalysis: ITripAnalysis): void {
    this.tripAnalysis = tripAnalysis;
    this.tripAnalysisFormService.resetForm(this.editForm, tripAnalysis);
  }
}
