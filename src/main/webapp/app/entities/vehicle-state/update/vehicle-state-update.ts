import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { VehicleStateService } from '../service/vehicle-state.service';
import { IVehicleState } from '../vehicle-state.model';

import { VehicleStateFormGroup, VehicleStateFormService } from './vehicle-state-form.service';

@Component({
  selector: 'jhi-vehicle-state-update',
  templateUrl: './vehicle-state-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class VehicleStateUpdate implements OnInit {
  readonly isSaving = signal(false);
  vehicleState: IVehicleState | null = null;

  protected vehicleStateService = inject(VehicleStateService);
  protected vehicleStateFormService = inject(VehicleStateFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: VehicleStateFormGroup = this.vehicleStateFormService.createVehicleStateFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ vehicleState }) => {
      this.vehicleState = vehicleState;
      if (vehicleState) {
        this.updateForm(vehicleState);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const vehicleState = this.vehicleStateFormService.getVehicleState(this.editForm);
    if (vehicleState.id === null) {
      this.subscribeToSaveResponse(this.vehicleStateService.create(vehicleState));
    } else {
      this.subscribeToSaveResponse(this.vehicleStateService.update(vehicleState));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IVehicleState | null>): void {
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

  protected updateForm(vehicleState: IVehicleState): void {
    this.vehicleState = vehicleState;
    this.vehicleStateFormService.resetForm(this.editForm, vehicleState);
  }
}
