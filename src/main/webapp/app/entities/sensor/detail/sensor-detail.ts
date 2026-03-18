import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ISensor } from '../sensor.model';

@Component({
  selector: 'jhi-sensor-detail',
  templateUrl: './sensor-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, TranslateDirective, TranslateModule, RouterLink],
})
export class SensorDetail {
  readonly sensor = input<ISensor | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
