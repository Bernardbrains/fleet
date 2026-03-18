import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { TripStatus } from 'app/entities/enumerations/trip-status.model';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { TripService } from '../service/trip.service';
import { ITrip } from '../trip.model';

import { TripFormGroup, TripFormService } from './trip-form.service';

@Component({
  selector: 'jhi-trip-update',
  templateUrl: './trip-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class TripUpdate implements OnInit {
  readonly isSaving = signal(false);
  trip: ITrip | null = null;
  tripStatusValues = Object.keys(TripStatus);

  protected tripService = inject(TripService);
  protected tripFormService = inject(TripFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: TripFormGroup = this.tripFormService.createTripFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ trip }) => {
      this.trip = trip;
      if (trip) {
        this.updateForm(trip);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const trip = this.tripFormService.getTrip(this.editForm);
    if (trip.id === null) {
      this.subscribeToSaveResponse(this.tripService.create(trip));
    } else {
      this.subscribeToSaveResponse(this.tripService.update(trip));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ITrip | null>): void {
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

  protected updateForm(trip: ITrip): void {
    this.trip = trip;
    this.tripFormService.resetForm(this.editForm, trip);
  }
}
