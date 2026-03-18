import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Data, ParamMap, Router, RouterLink } from '@angular/router';

import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap/modal';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription, combineLatest, filter, tap } from 'rxjs';

import { DEFAULT_SORT_DATA, ITEM_DELETED_EVENT, SORT } from 'app/config/navigation.constants';
import { Alert } from 'app/shared/alert/alert';
import { AlertError } from 'app/shared/alert/alert-error';
import { TranslateDirective } from 'app/shared/language';
import { SortByDirective, SortDirective, SortService, type SortState, sortStateSignal } from 'app/shared/sort';
import { TripAnalysisDeleteDialog } from '../delete/trip-analysis-delete-dialog';
import { TripAnalysisService } from '../service/trip-analysis.service';
import { ITripAnalysis } from '../trip-analysis.model';

@Component({
  selector: 'jhi-trip-analysis',
  templateUrl: './trip-analysis.html',
  imports: [
    RouterLink,
    FormsModule,
    FontAwesomeModule,
    AlertError,
    Alert,
    SortDirective,
    SortByDirective,
    TranslateDirective,
    TranslateModule,
  ],
})
export class TripAnalysis implements OnInit {
  subscription: Subscription | null = null;
  readonly tripAnalyses = signal<ITripAnalysis[]>([]);

  sortState = sortStateSignal({});

  readonly router = inject(Router);
  protected readonly tripAnalysisService = inject(TripAnalysisService);
  // eslint-disable-next-line @typescript-eslint/member-ordering
  readonly isLoading = this.tripAnalysisService.tripAnalysesResource.isLoading;
  protected readonly activatedRoute = inject(ActivatedRoute);
  protected readonly sortService = inject(SortService);
  protected modalService = inject(NgbModal);

  constructor() {
    effect(() => {
      this.tripAnalyses.set(this.fillComponentAttributesFromResponseBody([...this.tripAnalysisService.tripAnalyses()]));
    });
  }

  trackId = (item: ITripAnalysis): number => this.tripAnalysisService.getTripAnalysisIdentifier(item);

  ngOnInit(): void {
    this.subscription = combineLatest([this.activatedRoute.queryParamMap, this.activatedRoute.data])
      .pipe(
        tap(([params, data]) => this.fillComponentAttributeFromRoute(params, data)),
        tap(() => {
          if (this.tripAnalyses().length === 0) {
            this.load();
          }
        }),
      )
      .subscribe();
  }

  delete(tripAnalysis: ITripAnalysis): void {
    const modalRef = this.modalService.open(TripAnalysisDeleteDialog, { size: 'lg', backdrop: 'static' });
    modalRef.componentInstance.tripAnalysis = tripAnalysis;
    // unsubscribe not needed because closed completes on modal close
    modalRef.closed
      .pipe(
        filter(reason => reason === ITEM_DELETED_EVENT),
        tap(() => this.load()),
      )
      .subscribe();
  }

  load(): void {
    this.queryBackend();
  }

  navigateToWithComponentValues(event: SortState): void {
    this.handleNavigation(event);
  }

  protected fillComponentAttributeFromRoute(params: ParamMap, data: Data): void {
    this.sortState.set(this.sortService.parseSortParam(params.get(SORT) ?? data[DEFAULT_SORT_DATA]));
  }

  protected refineData(data: ITripAnalysis[]): ITripAnalysis[] {
    const { predicate, order } = this.sortState();
    return predicate && order ? data.sort(this.sortService.startSort({ predicate, order })) : data;
  }

  protected fillComponentAttributesFromResponseBody(data: ITripAnalysis[]): ITripAnalysis[] {
    return this.refineData(data);
  }

  protected queryBackend(): void {
    const queryObject: any = {
      sort: this.sortService.buildSortParam(this.sortState()),
    };
    this.tripAnalysisService.tripAnalysesParams.set(queryObject);
  }

  protected handleNavigation(sortState: SortState): void {
    const queryParamsObj = {
      sort: this.sortService.buildSortParam(sortState),
    };

    this.router.navigate(['./'], {
      relativeTo: this.activatedRoute,
      queryParams: queryParamsObj,
    });
  }
}
