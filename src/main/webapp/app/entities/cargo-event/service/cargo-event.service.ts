import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ICargoEvent, NewCargoEvent } from '../cargo-event.model';

export type PartialUpdateCargoEvent = Partial<ICargoEvent> & Pick<ICargoEvent, 'id'>;

type RestOf<T extends ICargoEvent | NewCargoEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestCargoEvent = RestOf<ICargoEvent>;

export type NewRestCargoEvent = RestOf<NewCargoEvent>;

export type PartialUpdateRestCargoEvent = RestOf<PartialUpdateCargoEvent>;

@Injectable()
export class CargoEventsService {
  readonly cargoEventsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly cargoEventsResource = httpResource<RestCargoEvent[]>(() => {
    const params = this.cargoEventsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of cargoEvent that have been fetched. It is updated when the cargoEventsResource emits a new value.
   * In case of error while fetching the cargoEvents, the signal is set to an empty array.
   */
  readonly cargoEvents = computed(() =>
    (this.cargoEventsResource.hasValue() ? this.cargoEventsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/cargo-events');

  protected convertValueFromServer(restCargoEvent: RestCargoEvent): ICargoEvent {
    return {
      ...restCargoEvent,
      timestamp: restCargoEvent.timestamp ? dayjs(restCargoEvent.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class CargoEventService extends CargoEventsService {
  protected readonly http = inject(HttpClient);

  create(cargoEvent: NewCargoEvent): Observable<ICargoEvent> {
    const copy = this.convertValueFromClient(cargoEvent);
    return this.http.post<RestCargoEvent>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(cargoEvent: ICargoEvent): Observable<ICargoEvent> {
    const copy = this.convertValueFromClient(cargoEvent);
    return this.http
      .put<RestCargoEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getCargoEventIdentifier(cargoEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(cargoEvent: PartialUpdateCargoEvent): Observable<ICargoEvent> {
    const copy = this.convertValueFromClient(cargoEvent);
    return this.http
      .patch<RestCargoEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getCargoEventIdentifier(cargoEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<ICargoEvent> {
    return this.http
      .get<RestCargoEvent>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<ICargoEvent[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestCargoEvent[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getCargoEventIdentifier(cargoEvent: Pick<ICargoEvent, 'id'>): number {
    return cargoEvent.id;
  }

  compareCargoEvent(o1: Pick<ICargoEvent, 'id'> | null, o2: Pick<ICargoEvent, 'id'> | null): boolean {
    return o1 && o2 ? this.getCargoEventIdentifier(o1) === this.getCargoEventIdentifier(o2) : o1 === o2;
  }

  addCargoEventToCollectionIfMissing<Type extends Pick<ICargoEvent, 'id'>>(
    cargoEventCollection: Type[],
    ...cargoEventsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const cargoEvents: Type[] = cargoEventsToCheck.filter(isPresent);
    if (cargoEvents.length > 0) {
      const cargoEventCollectionIdentifiers = cargoEventCollection.map(cargoEventItem => this.getCargoEventIdentifier(cargoEventItem));
      const cargoEventsToAdd = cargoEvents.filter(cargoEventItem => {
        const cargoEventIdentifier = this.getCargoEventIdentifier(cargoEventItem);
        if (cargoEventCollectionIdentifiers.includes(cargoEventIdentifier)) {
          return false;
        }
        cargoEventCollectionIdentifiers.push(cargoEventIdentifier);
        return true;
      });
      return [...cargoEventsToAdd, ...cargoEventCollection];
    }
    return cargoEventCollection;
  }

  protected convertValueFromClient<T extends ICargoEvent | NewCargoEvent | PartialUpdateCargoEvent>(cargoEvent: T): RestOf<T> {
    return {
      ...cargoEvent,
      timestamp: cargoEvent.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestCargoEvent): ICargoEvent {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestCargoEvent[]): ICargoEvent[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
