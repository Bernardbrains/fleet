import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ITrackingData, NewTrackingData } from '../tracking-data.model';

export type PartialUpdateTrackingData = Partial<ITrackingData> & Pick<ITrackingData, 'id'>;

type RestOf<T extends ITrackingData | NewTrackingData> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestTrackingData = RestOf<ITrackingData>;

export type NewRestTrackingData = RestOf<NewTrackingData>;

export type PartialUpdateRestTrackingData = RestOf<PartialUpdateTrackingData>;

@Injectable()
export class TrackingDatasService {
  readonly trackingDatasParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly trackingDatasResource = httpResource<RestTrackingData[]>(() => {
    const params = this.trackingDatasParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of trackingData that have been fetched. It is updated when the trackingDatasResource emits a new value.
   * In case of error while fetching the trackingDatas, the signal is set to an empty array.
   */
  readonly trackingDatas = computed(() =>
    (this.trackingDatasResource.hasValue() ? this.trackingDatasResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/tracking-data');

  protected convertValueFromServer(restTrackingData: RestTrackingData): ITrackingData {
    return {
      ...restTrackingData,
      timestamp: restTrackingData.timestamp ? dayjs(restTrackingData.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class TrackingDataService extends TrackingDatasService {
  protected readonly http = inject(HttpClient);

  create(trackingData: NewTrackingData): Observable<ITrackingData> {
    const copy = this.convertValueFromClient(trackingData);
    return this.http.post<RestTrackingData>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(trackingData: ITrackingData): Observable<ITrackingData> {
    const copy = this.convertValueFromClient(trackingData);
    return this.http
      .put<RestTrackingData>(`${this.resourceUrl}/${encodeURIComponent(this.getTrackingDataIdentifier(trackingData))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(trackingData: PartialUpdateTrackingData): Observable<ITrackingData> {
    const copy = this.convertValueFromClient(trackingData);
    return this.http
      .patch<RestTrackingData>(`${this.resourceUrl}/${encodeURIComponent(this.getTrackingDataIdentifier(trackingData))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<ITrackingData> {
    return this.http
      .get<RestTrackingData>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<ITrackingData[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestTrackingData[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getTrackingDataIdentifier(trackingData: Pick<ITrackingData, 'id'>): number {
    return trackingData.id;
  }

  compareTrackingData(o1: Pick<ITrackingData, 'id'> | null, o2: Pick<ITrackingData, 'id'> | null): boolean {
    return o1 && o2 ? this.getTrackingDataIdentifier(o1) === this.getTrackingDataIdentifier(o2) : o1 === o2;
  }

  addTrackingDataToCollectionIfMissing<Type extends Pick<ITrackingData, 'id'>>(
    trackingDataCollection: Type[],
    ...trackingDatasToCheck: (Type | null | undefined)[]
  ): Type[] {
    const trackingDatas: Type[] = trackingDatasToCheck.filter(isPresent);
    if (trackingDatas.length > 0) {
      const trackingDataCollectionIdentifiers = trackingDataCollection.map(trackingDataItem =>
        this.getTrackingDataIdentifier(trackingDataItem),
      );
      const trackingDatasToAdd = trackingDatas.filter(trackingDataItem => {
        const trackingDataIdentifier = this.getTrackingDataIdentifier(trackingDataItem);
        if (trackingDataCollectionIdentifiers.includes(trackingDataIdentifier)) {
          return false;
        }
        trackingDataCollectionIdentifiers.push(trackingDataIdentifier);
        return true;
      });
      return [...trackingDatasToAdd, ...trackingDataCollection];
    }
    return trackingDataCollection;
  }

  protected convertValueFromClient<T extends ITrackingData | NewTrackingData | PartialUpdateTrackingData>(trackingData: T): RestOf<T> {
    return {
      ...trackingData,
      timestamp: trackingData.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestTrackingData): ITrackingData {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestTrackingData[]): ITrackingData[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
