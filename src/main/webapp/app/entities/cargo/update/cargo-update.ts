import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { ICargo } from '../cargo.model';
import { CargoService } from '../service/cargo.service';

import { CargoFormGroup, CargoFormService } from './cargo-form.service';

@Component({
  selector: 'jhi-cargo-update',
  templateUrl: './cargo-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class CargoUpdate implements OnInit {
  readonly isSaving = signal(false);
  cargo: ICargo | null = null;

  protected cargoService = inject(CargoService);
  protected cargoFormService = inject(CargoFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: CargoFormGroup = this.cargoFormService.createCargoFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ cargo }) => {
      this.cargo = cargo;
      if (cargo) {
        this.updateForm(cargo);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const cargo = this.cargoFormService.getCargo(this.editForm);
    if (cargo.id === null) {
      this.subscribeToSaveResponse(this.cargoService.create(cargo));
    } else {
      this.subscribeToSaveResponse(this.cargoService.update(cargo));
    }
  }

  protected subscribeToSaveResponse(result: Observable<ICargo | null>): void {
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

  protected updateForm(cargo: ICargo): void {
    this.cargo = cargo;
    this.cargoFormService.resetForm(this.editForm, cargo);
  }
}
