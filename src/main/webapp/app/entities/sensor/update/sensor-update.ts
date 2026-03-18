import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { SensorType } from 'app/entities/enumerations/sensor-type.model';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ISensor } from '../sensor.model';
import { SensorService } from '../service/sensor.service';

import { SensorFormGroup, SensorFormService } from './sensor-form.service';

@Component({
  selector: 'jhi-sensor-update',
  templateUrl: './sensor-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class SensorUpdate implements OnInit {
  readonly isSaving = signal(false);
  sensor: ISensor | null = null;
  sensorTypeValues = Object.keys(SensorType);

  protected sensorService = inject(SensorService);
  protected sensorFormService = inject(SensorFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: SensorFormGroup = this.sensorFormService.createSensorFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ sensor }) => {
      this.sensor = sensor;
      if (sensor) {
        this.updateForm(sensor);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const sensor = this.sensorFormService.getSensor(this.editForm);
    if (sensor.id === null) {
      this.subscribeToSaveResponse(this.sensorService.create(sensor));
    } else {
      this.subscribeToSaveResponse(this.sensorService.update(sensor));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ISensor | null>): void {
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

  protected updateForm(sensor: ISensor): void {
    this.sensor = sensor;
    this.sensorFormService.resetForm(this.editForm, sensor);
  }
}
