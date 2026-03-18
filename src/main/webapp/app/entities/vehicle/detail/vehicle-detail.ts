import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IVehicle } from '../vehicle.model';

@Component({
  selector: 'jhi-vehicle-detail',
  templateUrl: './vehicle-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, TranslateDirective, TranslateModule, RouterLink],
})
export class VehicleDetail {
  readonly vehicle = input<IVehicle | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
