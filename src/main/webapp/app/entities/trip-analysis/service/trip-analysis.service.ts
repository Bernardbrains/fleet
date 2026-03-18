import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ITripAnalysis, NewTripAnalysis } from '../trip-analysis.model';

export type PartialUpdateTripAnalysis = Partial<ITripAnalysis> & Pick<ITripAnalysis, 'id'>;

@Injectable()
export class TripAnalysesService {
  readonly tripAnalysesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly tripAnalysesResource = httpResource<ITripAnalysis[]>(() => {
    const params = this.tripAnalysesParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of tripAnalysis that have been fetched. It is updated when the tripAnalysesResource emits a new value.
   * In case of error while fetching the tripAnalyses, the signal is set to an empty array.
   */
  readonly tripAnalyses = computed(() => (this.tripAnalysesResource.hasValue() ? this.tripAnalysesResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/trip-analyses');
}

@Injectable({ providedIn: 'root' })
export class TripAnalysisService extends TripAnalysesService {
  protected readonly http = inject(HttpClient);

  create(tripAnalysis: NewTripAnalysis): Observable<ITripAnalysis> {
    return this.http.post<ITripAnalysis>(this.resourceUrl, tripAnalysis);
  }

  update(tripAnalysis: ITripAnalysis): Observable<ITripAnalysis> {
    return this.http.put<ITripAnalysis>(
      `${this.resourceUrl}/${encodeURIComponent(this.getTripAnalysisIdentifier(tripAnalysis))}`,
      tripAnalysis,
    );
  }

  partialUpdate(tripAnalysis: PartialUpdateTripAnalysis): Observable<ITripAnalysis> {
    return this.http.patch<ITripAnalysis>(
      `${this.resourceUrl}/${encodeURIComponent(this.getTripAnalysisIdentifier(tripAnalysis))}`,
      tripAnalysis,
    );
  }

  find(id: number): Observable<ITripAnalysis> {
    return this.http.get<ITripAnalysis>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<ITripAnalysis[]>> {
    const options = createRequestOption(req);
    return this.http.get<ITripAnalysis[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getTripAnalysisIdentifier(tripAnalysis: Pick<ITripAnalysis, 'id'>): number {
    return tripAnalysis.id;
  }

  compareTripAnalysis(o1: Pick<ITripAnalysis, 'id'> | null, o2: Pick<ITripAnalysis, 'id'> | null): boolean {
    return o1 && o2 ? this.getTripAnalysisIdentifier(o1) === this.getTripAnalysisIdentifier(o2) : o1 === o2;
  }

  addTripAnalysisToCollectionIfMissing<Type extends Pick<ITripAnalysis, 'id'>>(
    tripAnalysisCollection: Type[],
    ...tripAnalysesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const tripAnalyses: Type[] = tripAnalysesToCheck.filter(isPresent);
    if (tripAnalyses.length > 0) {
      const tripAnalysisCollectionIdentifiers = tripAnalysisCollection.map(tripAnalysisItem =>
        this.getTripAnalysisIdentifier(tripAnalysisItem),
      );
      const tripAnalysesToAdd = tripAnalyses.filter(tripAnalysisItem => {
        const tripAnalysisIdentifier = this.getTripAnalysisIdentifier(tripAnalysisItem);
        if (tripAnalysisCollectionIdentifiers.includes(tripAnalysisIdentifier)) {
          return false;
        }
        tripAnalysisCollectionIdentifiers.push(tripAnalysisIdentifier);
        return true;
      });
      return [...tripAnalysesToAdd, ...tripAnalysisCollection];
    }
    return tripAnalysisCollection;
  }
}
