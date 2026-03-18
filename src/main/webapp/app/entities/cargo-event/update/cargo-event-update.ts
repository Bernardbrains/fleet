import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ICargoEvent } from '../cargo-event.model';
import { CargoEventService } from '../service/cargo-event.service';

import { CargoEventFormGroup, CargoEventFormService } from './cargo-event-form.service';

@Component({
  selector: 'jhi-cargo-event-update',
  templateUrl: './cargo-event-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class CargoEventUpdate implements OnInit {
  readonly isSaving = signal(false);
  cargoEvent: ICargoEvent | null = null;

  protected cargoEventService = inject(CargoEventService);
  protected cargoEventFormService = inject(CargoEventFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: CargoEventFormGroup = this.cargoEventFormService.createCargoEventFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ cargoEvent }) => {
      this.cargoEvent = cargoEvent;
      if (cargoEvent) {
        this.updateForm(cargoEvent);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const cargoEvent = this.cargoEventFormService.getCargoEvent(this.editForm);
    if (cargoEvent.id === null) {
      this.subscribeToSaveResponse(this.cargoEventService.create(cargoEvent));
    } else {
      this.subscribeToSaveResponse(this.cargoEventService.update(cargoEvent));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ICargoEvent | null>): void {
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

  protected updateForm(cargoEvent: ICargoEvent): void {
    this.cargoEvent = cargoEvent;
    this.cargoEventFormService.resetForm(this.editForm, cargoEvent);
  }
}
