import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IVideoEvent, NewVideoEvent } from '../video-event.model';

export type PartialUpdateVideoEvent = Partial<IVideoEvent> & Pick<IVideoEvent, 'id'>;

type RestOf<T extends IVideoEvent | NewVideoEvent> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestVideoEvent = RestOf<IVideoEvent>;

export type NewRestVideoEvent = RestOf<NewVideoEvent>;

export type PartialUpdateRestVideoEvent = RestOf<PartialUpdateVideoEvent>;

@Injectable()
export class VideoEventsService {
  readonly videoEventsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly videoEventsResource = httpResource<RestVideoEvent[]>(() => {
    const params = this.videoEventsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of videoEvent that have been fetched. It is updated when the videoEventsResource emits a new value.
   * In case of error while fetching the videoEvents, the signal is set to an empty array.
   */
  readonly videoEvents = computed(() =>
    (this.videoEventsResource.hasValue() ? this.videoEventsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/video-events');

  protected convertValueFromServer(restVideoEvent: RestVideoEvent): IVideoEvent {
    return {
      ...restVideoEvent,
      timestamp: restVideoEvent.timestamp ? dayjs(restVideoEvent.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class VideoEventService extends VideoEventsService {
  protected readonly http = inject(HttpClient);

  create(videoEvent: NewVideoEvent): Observable<IVideoEvent> {
    const copy = this.convertValueFromClient(videoEvent);
    return this.http.post<RestVideoEvent>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(videoEvent: IVideoEvent): Observable<IVideoEvent> {
    const copy = this.convertValueFromClient(videoEvent);
    return this.http
      .put<RestVideoEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getVideoEventIdentifier(videoEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(videoEvent: PartialUpdateVideoEvent): Observable<IVideoEvent> {
    const copy = this.convertValueFromClient(videoEvent);
    return this.http
      .patch<RestVideoEvent>(`${this.resourceUrl}/${encodeURIComponent(this.getVideoEventIdentifier(videoEvent))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IVideoEvent> {
    return this.http
      .get<RestVideoEvent>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IVideoEvent[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestVideoEvent[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getVideoEventIdentifier(videoEvent: Pick<IVideoEvent, 'id'>): number {
    return videoEvent.id;
  }

  compareVideoEvent(o1: Pick<IVideoEvent, 'id'> | null, o2: Pick<IVideoEvent, 'id'> | null): boolean {
    return o1 && o2 ? this.getVideoEventIdentifier(o1) === this.getVideoEventIdentifier(o2) : o1 === o2;
  }

  addVideoEventToCollectionIfMissing<Type extends Pick<IVideoEvent, 'id'>>(
    videoEventCollection: Type[],
    ...videoEventsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const videoEvents: Type[] = videoEventsToCheck.filter(isPresent);
    if (videoEvents.length > 0) {
      const videoEventCollectionIdentifiers = videoEventCollection.map(videoEventItem => this.getVideoEventIdentifier(videoEventItem));
      const videoEventsToAdd = videoEvents.filter(videoEventItem => {
        const videoEventIdentifier = this.getVideoEventIdentifier(videoEventItem);
        if (videoEventCollectionIdentifiers.includes(videoEventIdentifier)) {
          return false;
        }
        videoEventCollectionIdentifiers.push(videoEventIdentifier);
        return true;
      });
      return [...videoEventsToAdd, ...videoEventCollection];
    }
    return videoEventCollection;
  }

  protected convertValueFromClient<T extends IVideoEvent | NewVideoEvent | PartialUpdateVideoEvent>(videoEvent: T): RestOf<T> {
    return {
      ...videoEvent,
      timestamp: videoEvent.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestVideoEvent): IVideoEvent {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestVideoEvent[]): IVideoEvent[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
