import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertSeverity } from 'app/entities/enumerations/alert-severity.model';
import { AlertType } from 'app/entities/enumerations/alert-type.model';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IAlert } from '../alert.model';
import { AlertService } from '../service/alert.service';

import { AlertFormGroup, AlertFormService } from './alert-form.service';

@Component({
  selector: 'jhi-alert-update',
  templateUrl: './alert-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class AlertUpdate implements OnInit {
  readonly isSaving = signal(false);
  alert: IAlert | null = null;
  alertTypeValues = Object.keys(AlertType);
  alertSeverityValues = Object.keys(AlertSeverity);

  protected alertService = inject(AlertService);
  protected alertFormService = inject(AlertFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: AlertFormGroup = this.alertFormService.createAlertFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ alert }) => {
      this.alert = alert;
      if (alert) {
        this.updateForm(alert);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const alert = this.alertFormService.getAlert(this.editForm);
    if (alert.id === null) {
      this.subscribeToSaveResponse(this.alertService.create(alert));
    } else {
      this.subscribeToSaveResponse(this.alertService.update(alert));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IAlert | null>): void {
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

  protected updateForm(alert: IAlert): void {
    this.alert = alert;
    this.alertFormService.resetForm(this.editForm, alert);
  }
}
