import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { FormatMediumDatetimePipe } from 'app/shared/date';
import { TranslateDirective } from 'app/shared/language';
import { ITrackingData } from '../tracking-data.model';

@Component({
  selector: 'jhi-tracking-data-detail',
  templateUrl: './tracking-data-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, TranslateDirective, TranslateModule, RouterLink, FormatMediumDatetimePipe],
})
export class TrackingDataDetail {
  readonly trackingData = input<ITrackingData | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
