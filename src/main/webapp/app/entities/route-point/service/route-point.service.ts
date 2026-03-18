import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IRoutePoint, NewRoutePoint } from '../route-point.model';

export type PartialUpdateRoutePoint = Partial<IRoutePoint> & Pick<IRoutePoint, 'id'>;

type RestOf<T extends IRoutePoint | NewRoutePoint> = Omit<T, 'expectedArrivalTime'> & {
  expectedArrivalTime?: string | null;
};

export type RestRoutePoint = RestOf<IRoutePoint>;

export type NewRestRoutePoint = RestOf<NewRoutePoint>;

export type PartialUpdateRestRoutePoint = RestOf<PartialUpdateRoutePoint>;

@Injectable()
export class RoutePointsService {
  readonly routePointsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly routePointsResource = httpResource<RestRoutePoint[]>(() => {
    const params = this.routePointsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of routePoint that have been fetched. It is updated when the routePointsResource emits a new value.
   * In case of error while fetching the routePoints, the signal is set to an empty array.
   */
  readonly routePoints = computed(() =>
    (this.routePointsResource.hasValue() ? this.routePointsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/route-points');

  protected convertValueFromServer(restRoutePoint: RestRoutePoint): IRoutePoint {
    return {
      ...restRoutePoint,
      expectedArrivalTime: restRoutePoint.expectedArrivalTime ? dayjs(restRoutePoint.expectedArrivalTime) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class RoutePointService extends RoutePointsService {
  protected readonly http = inject(HttpClient);

  create(routePoint: NewRoutePoint): Observable<IRoutePoint> {
    const copy = this.convertValueFromClient(routePoint);
    return this.http.post<RestRoutePoint>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(routePoint: IRoutePoint): Observable<IRoutePoint> {
    const copy = this.convertValueFromClient(routePoint);
    return this.http
      .put<RestRoutePoint>(`${this.resourceUrl}/${encodeURIComponent(this.getRoutePointIdentifier(routePoint))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(routePoint: PartialUpdateRoutePoint): Observable<IRoutePoint> {
    const copy = this.convertValueFromClient(routePoint);
    return this.http
      .patch<RestRoutePoint>(`${this.resourceUrl}/${encodeURIComponent(this.getRoutePointIdentifier(routePoint))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IRoutePoint> {
    return this.http
      .get<RestRoutePoint>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IRoutePoint[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestRoutePoint[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getRoutePointIdentifier(routePoint: Pick<IRoutePoint, 'id'>): number {
    return routePoint.id;
  }

  compareRoutePoint(o1: Pick<IRoutePoint, 'id'> | null, o2: Pick<IRoutePoint, 'id'> | null): boolean {
    return o1 && o2 ? this.getRoutePointIdentifier(o1) === this.getRoutePointIdentifier(o2) : o1 === o2;
  }

  addRoutePointToCollectionIfMissing<Type extends Pick<IRoutePoint, 'id'>>(
    routePointCollection: Type[],
    ...routePointsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const routePoints: Type[] = routePointsToCheck.filter(isPresent);
    if (routePoints.length > 0) {
      const routePointCollectionIdentifiers = routePointCollection.map(routePointItem => this.getRoutePointIdentifier(routePointItem));
      const routePointsToAdd = routePoints.filter(routePointItem => {
        const routePointIdentifier = this.getRoutePointIdentifier(routePointItem);
        if (routePointCollectionIdentifiers.includes(routePointIdentifier)) {
          return false;
        }
        routePointCollectionIdentifiers.push(routePointIdentifier);
        return true;
      });
      return [...routePointsToAdd, ...routePointCollection];
    }
    return routePointCollection;
  }

  protected convertValueFromClient<T extends IRoutePoint | NewRoutePoint | PartialUpdateRoutePoint>(routePoint: T): RestOf<T> {
    return {
      ...routePoint,
      expectedArrivalTime: routePoint.expectedArrivalTime?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestRoutePoint): IRoutePoint {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestRoutePoint[]): IRoutePoint[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
