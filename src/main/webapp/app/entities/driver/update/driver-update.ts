import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { DriverStatus } from 'app/entities/enumerations/driver-status.model';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IDriver } from '../driver.model';
import { DriverService } from '../service/driver.service';

import { DriverFormGroup, DriverFormService } from './driver-form.service';

@Component({
  selector: 'jhi-driver-update',
  templateUrl: './driver-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class DriverUpdate implements OnInit {
  readonly isSaving = signal(false);
  driver: IDriver | null = null;
  driverStatusValues = Object.keys(DriverStatus);

  protected driverService = inject(DriverService);
  protected driverFormService = inject(DriverFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: DriverFormGroup = this.driverFormService.createDriverFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ driver }) => {
      this.driver = driver;
      if (driver) {
        this.updateForm(driver);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const driver = this.driverFormService.getDriver(this.editForm);
    if (driver.id === null) {
      this.subscribeToSaveResponse(this.driverService.create(driver));
    } else {
      this.subscribeToSaveResponse(this.driverService.update(driver));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IDriver | null>): void {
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

  protected updateForm(driver: IDriver): void {
    this.driver = driver;
    this.driverFormService.resetForm(this.editForm, driver);
  }
}
