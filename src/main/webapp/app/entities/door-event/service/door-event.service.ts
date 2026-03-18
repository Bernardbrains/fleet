import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IDoorEvent, NewDoorEvent } from '../door-event.model';

export type PartialUpdateDoorEvent = Partial<IDoorEvent> & Pick<IDoorEvent, 'id'>;

type RestOf<T extends IDoorEvent | NewDoorEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestDoorEvent = RestOf<IDoorEvent>;

export type NewRestDoorEvent = RestOf<NewDoorEvent>;

export type PartialUpdateRestDoorEvent = RestOf<PartialUpdateDoorEvent>;

@Injectable()
export class DoorEventsService {
  readonly doorEventsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly doorEventsResource = httpResource<RestDoorEvent[]>(() => {
    const params = this.doorEventsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of doorEvent that have been fetched. It is updated when the doorEventsResource emits a new value.
   * In case of error while fetching the doorEvents, the signal is set to an empty array.
   */
  readonly doorEvents = computed(() =>
    (this.doorEventsResource.hasValue() ? this.doorEventsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/door-events');

  protected convertValueFromServer(restDoorEvent: RestDoorEvent): IDoorEvent {
    return {
      ...restDoorEvent,
      timestamp: restDoorEvent.timestamp ? dayjs(restDoorEvent.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class DoorEventService extends DoorEventsService {
  protected readonly http = inject(HttpClient);

  create(doorEvent: NewDoorEvent): Observable<IDoorEvent> {
    const copy = this.convertValueFromClient(doorEvent);
    return this.http.post<RestDoorEvent>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(doorEvent: IDoorEvent): Observable<IDoorEvent> {
    const copy = this.convertValueFromClient(doorEvent);
    return this.http
      .put<RestDoorEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getDoorEventIdentifier(doorEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(doorEvent: PartialUpdateDoorEvent): Observable<IDoorEvent> {
    const copy = this.convertValueFromClient(doorEvent);
    return this.http
      .patch<RestDoorEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getDoorEventIdentifier(doorEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IDoorEvent> {
    return this.http
      .get<RestDoorEvent>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IDoorEvent[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestDoorEvent[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getDoorEventIdentifier(doorEvent: Pick<IDoorEvent, 'id'>): number {
    return doorEvent.id;
  }

  compareDoorEvent(o1: Pick<IDoorEvent, 'id'> | null, o2: Pick<IDoorEvent, 'id'> | null): boolean {
    return o1 && o2 ? this.getDoorEventIdentifier(o1) === this.getDoorEventIdentifier(o2) : o1 === o2;
  }

  addDoorEventToCollectionIfMissing<Type extends Pick<IDoorEvent, 'id'>>(
    doorEventCollection: Type[],
    ...doorEventsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const doorEvents: Type[] = doorEventsToCheck.filter(isPresent);
    if (doorEvents.length > 0) {
      const doorEventCollectionIdentifiers = doorEventCollection.map(doorEventItem => this.getDoorEventIdentifier(doorEventItem));
      const doorEventsToAdd = doorEvents.filter(doorEventItem => {
        const doorEventIdentifier = this.getDoorEventIdentifier(doorEventItem);
        if (doorEventCollectionIdentifiers.includes(doorEventIdentifier)) {
          return false;
        }
        doorEventCollectionIdentifiers.push(doorEventIdentifier);
        return true;
      });
      return [...doorEventsToAdd, ...doorEventCollection];
    }
    return doorEventCollection;
  }

  protected convertValueFromClient<T extends IDoorEvent | NewDoorEvent | PartialUpdateDoorEvent>(doorEvent: T): RestOf<T> {
    return {
      ...doorEvent,
      timestamp: doorEvent.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestDoorEvent): IDoorEvent {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestDoorEvent[]): IDoorEvent[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
