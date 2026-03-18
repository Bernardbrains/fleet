import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ITrip, NewTrip } from '../trip.model';

export type PartialUpdateTrip = Partial<ITrip> & Pick<ITrip, 'id'>;

type RestOf<T extends ITrip | NewTrip> = Omit<T, 'plannedStartTime' | 'plannedEndTime' | 'actualStartTime' | 'actualEndTime'> & {
  plannedStartTime?: string | null;
  plannedEndTime?: string | null;
  actualStartTime?: string | null;
  actualEndTime?: string | null;
};

export type RestTrip = RestOf<ITrip>;

export type NewRestTrip = RestOf<NewTrip>;

export type PartialUpdateRestTrip = RestOf<PartialUpdateTrip>;

@Injectable()
export class TripsService {
  readonly tripsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly tripsResource = httpResource<RestTrip[]>(() => {
    const params = this.tripsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of trip that have been fetched. It is updated when the tripsResource emits a new value.
   * In case of error while fetching the trips, the signal is set to an empty array.
   */
  readonly trips = computed(() =>
    (this.tripsResource.hasValue() ? this.tripsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/trips');

  protected convertValueFromServer(restTrip: RestTrip): ITrip {
    return {
      ...restTrip,
      plannedStartTime: restTrip.plannedStartTime ? dayjs(restTrip.plannedStartTime) : undefined,
      plannedEndTime: restTrip.plannedEndTime ? dayjs(restTrip.plannedEndTime) : undefined,
      actualStartTime: restTrip.actualStartTime ? dayjs(restTrip.actualStartTime) : undefined,
      actualEndTime: restTrip.actualEndTime ? dayjs(restTrip.actualEndTime) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class TripService extends TripsService {
  protected readonly http = inject(HttpClient);

  create(trip: NewTrip): Observable<ITrip> {
    const copy = this.convertValueFromClient(trip);
    return this.http.post<RestTrip>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(trip: ITrip): Observable<ITrip> {
    const copy = this.convertValueFromClient(trip);
    return this.http
      .put<RestTrip>(`${this.resourceUrl}/${encodeURIComponent(this.getTripIdentifier(trip))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(trip: PartialUpdateTrip): Observable<ITrip> {
    const copy = this.convertValueFromClient(trip);
    return this.http
      .patch<RestTrip>(`${this.resourceUrl}/${encodeURIComponent(this.getTripIdentifier(trip))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<ITrip> {
    return this.http.get<RestTrip>(`${this.resourceUrl}/${encodeURIComponent(id)}`).pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<ITrip[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestTrip[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getTripIdentifier(trip: Pick<ITrip, 'id'>): number {
    return trip.id;
  }

  compareTrip(o1: Pick<ITrip, 'id'> | null, o2: Pick<ITrip, 'id'> | null): boolean {
    return o1 && o2 ? this.getTripIdentifier(o1) === this.getTripIdentifier(o2) : o1 === o2;
  }

  addTripToCollectionIfMissing<Type extends Pick<ITrip, 'id'>>(
    tripCollection: Type[],
    ...tripsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const trips: Type[] = tripsToCheck.filter(isPresent);
    if (trips.length > 0) {
      const tripCollectionIdentifiers = tripCollection.map(tripItem => this.getTripIdentifier(tripItem));
      const tripsToAdd = trips.filter(tripItem => {
        const tripIdentifier = this.getTripIdentifier(tripItem);
        if (tripCollectionIdentifiers.includes(tripIdentifier)) {
          return false;
        }
        tripCollectionIdentifiers.push(tripIdentifier);
        return true;
      });
      return [...tripsToAdd, ...tripCollection];
    }
    return tripCollection;
  }

  protected convertValueFromClient<T extends ITrip | NewTrip | PartialUpdateTrip>(trip: T): RestOf<T> {
    return {
      ...trip,
      plannedStartTime: trip.plannedStartTime?.toJSON() ?? null,
      plannedEndTime: trip.plannedEndTime?.toJSON() ?? null,
      actualStartTime: trip.actualStartTime?.toJSON() ?? null,
      actualEndTime: trip.actualEndTime?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestTrip): ITrip {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestTrip[]): ITrip[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
