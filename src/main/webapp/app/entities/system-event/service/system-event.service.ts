import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ISystemEvent, NewSystemEvent } from '../system-event.model';

export type PartialUpdateSystemEvent = Partial<ISystemEvent> & Pick<ISystemEvent, 'id'>;

type RestOf<T extends ISystemEvent | NewSystemEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestSystemEvent = RestOf<ISystemEvent>;

export type NewRestSystemEvent = RestOf<NewSystemEvent>;

export type PartialUpdateRestSystemEvent = RestOf<PartialUpdateSystemEvent>;

@Injectable()
export class SystemEventsService {
  readonly systemEventsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly systemEventsResource = httpResource<RestSystemEvent[]>(() => {
    const params = this.systemEventsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of systemEvent that have been fetched. It is updated when the systemEventsResource emits a new value.
   * In case of error while fetching the systemEvents, the signal is set to an empty array.
   */
  readonly systemEvents = computed(() =>
    (this.systemEventsResource.hasValue() ? this.systemEventsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/system-events');

  protected convertValueFromServer(restSystemEvent: RestSystemEvent): ISystemEvent {
    return {
      ...restSystemEvent,
      timestamp: restSystemEvent.timestamp ? dayjs(restSystemEvent.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class SystemEventService extends SystemEventsService {
  protected readonly http = inject(HttpClient);

  create(systemEvent: NewSystemEvent): Observable<ISystemEvent> {
    const copy = this.convertValueFromClient(systemEvent);
    return this.http.post<RestSystemEvent>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(systemEvent: ISystemEvent): Observable<ISystemEvent> {
    const copy = this.convertValueFromClient(systemEvent);
    return this.http
      .put<RestSystemEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getSystemEventIdentifier(systemEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(systemEvent: PartialUpdateSystemEvent): Observable<ISystemEvent> {
    const copy = this.convertValueFromClient(systemEvent);
    return this.http
      .patch<RestSystemEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getSystemEventIdentifier(systemEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<ISystemEvent> {
    return this.http
      .get<RestSystemEvent>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<ISystemEvent[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestSystemEvent[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getSystemEventIdentifier(systemEvent: Pick<ISystemEvent, 'id'>): number {
    return systemEvent.id;
  }

  compareSystemEvent(o1: Pick<ISystemEvent, 'id'> | null, o2: Pick<ISystemEvent, 'id'> | null): boolean {
    return o1 && o2 ? this.getSystemEventIdentifier(o1) === this.getSystemEventIdentifier(o2) : o1 === o2;
  }

  addSystemEventToCollectionIfMissing<Type extends Pick<ISystemEvent, 'id'>>(
    systemEventCollection: Type[],
    ...systemEventsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const systemEvents: Type[] = systemEventsToCheck.filter(isPresent);
    if (systemEvents.length > 0) {
      const systemEventCollectionIdentifiers = systemEventCollection.map(systemEventItem => this.getSystemEventIdentifier(systemEventItem));
      const systemEventsToAdd = systemEvents.filter(systemEventItem => {
        const systemEventIdentifier = this.getSystemEventIdentifier(systemEventItem);
        if (systemEventCollectionIdentifiers.includes(systemEventIdentifier)) {
          return false;
        }
        systemEventCollectionIdentifiers.push(systemEventIdentifier);
        return true;
      });
      return [...systemEventsToAdd, ...systemEventCollection];
    }
    return systemEventCollection;
  }

  protected convertValueFromClient<T extends ISystemEvent | NewSystemEvent | PartialUpdateSystemEvent>(systemEvent: T): RestOf<T> {
    return {
      ...systemEvent,
      timestamp: systemEvent.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestSystemEvent): ISystemEvent {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestSystemEvent[]): ISystemEvent[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
