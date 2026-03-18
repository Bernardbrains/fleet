import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { FormatMediumDatetimePipe } from 'app/shared/date';
import { TranslateDirective } from 'app/shared/language';
import { IRoutePoint } from '../route-point.model';

@Component({
  selector: 'jhi-route-point-detail',
  templateUrl: './route-point-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, TranslateDirective, TranslateModule, RouterLink, FormatMediumDatetimePipe],
})
export class RoutePointDetail {
  readonly routePoint = input<IRoutePoint | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
