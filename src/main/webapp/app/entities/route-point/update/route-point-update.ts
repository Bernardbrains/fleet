import { Component, OnInit, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { IRoutePoint } from '../route-point.model';
import { RoutePointService } from '../service/route-point.service';

import { RoutePointFormGroup, RoutePointFormService } from './route-point-form.service';

@Component({
  selector: 'jhi-route-point-update',
  templateUrl: './route-point-update.html',
  imports: [TranslateDirective, TranslateModule, FontAwesomeModule, AlertError, ReactiveFormsModule],
})
export class RoutePointUpdate implements OnInit {
  readonly isSaving = signal(false);
  routePoint: IRoutePoint | null = null;

  protected routePointService = inject(RoutePointService);
  protected routePointFormService = inject(RoutePointFormService);
  protected activatedRoute = inject(ActivatedRoute);

  // eslint-disable-next-line @typescript-eslint/member-ordering
  editForm: RoutePointFormGroup = this.routePointFormService.createRoutePointFormGroup();

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ routePoint }) => {
      this.routePoint = routePoint;
      if (routePoint) {
        this.updateForm(routePoint);
      }
    });
  }

  previousState(): void {
    globalThis.history.back();
  }

  save(): void {
    this.isSaving.set(true);
    const routePoint = this.routePointFormService.getRoutePoint(this.editForm);
    if (routePoint.id === null) {
      this.subscribeToSaveResponse(this.routePointService.create(routePoint));
    } else {
      this.subscribeToSaveResponse(this.routePointService.update(routePoint));
    }
  }

  protected subscribeToSaveResponse(result: Observable<IRoutePoint | null>): void {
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

  protected updateForm(routePoint: IRoutePoint): void {
    this.routePoint = routePoint;
    this.routePointFormService.resetForm(this.editForm, routePoint);
  }
}
