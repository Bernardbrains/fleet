import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IFuelLog } from '../fuel-log.model';
import { FuelLogService } from '../service/fuel-log.service';

import { FuelLogFormGroup, FuelLogFormService } from './fuel-log-form.service';

@Component({
  selector: 'jhi-fuel-log-update',
  templateUrl: './fuel-log-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class FuelLogUpdate implements OnInit {
  readonly isSaving = signal(false);
  fuelLog: IFuelLog | null = null;

  protected fuelLogService = inject(FuelLogService);
  protected fuelLogFormService = inject(FuelLogFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: FuelLogFormGroup = this.fuelLogFormService.createFuelLogFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ fuelLog }) => {
      this.fuelLog = fuelLog;
      if (fuelLog) {
        this.updateForm(fuelLog);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const fuelLog = this.fuelLogFormService.getFuelLog(this.editForm);
    if (fuelLog.id === null) {
      this.subscribeToSaveResponse(this.fuelLogService.create(fuelLog));
    } else {
      this.subscribeToSaveResponse(this.fuelLogService.update(fuelLog));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IFuelLog | null>): void {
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

  protected updateForm(fuelLog: IFuelLog): void {
    this.fuelLog = fuelLog;
    this.fuelLogFormService.resetForm(this.editForm, fuelLog);
  }
}
