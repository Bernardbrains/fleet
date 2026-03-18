import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';

import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ICargo } from '../cargo.model';

@Component({
  selector: 'jhi-cargo-detail',
  templateUrl: './cargo-detail.html',
  imports: [FontAwesomeModule, Alert, AlertError, TranslateDirective, TranslateModule, RouterLink],
})
export class CargoDetail {
  readonly cargo = input<ICargo | null>(null);

  previousState(): void {
    globalThis.history.back();
  }
}
