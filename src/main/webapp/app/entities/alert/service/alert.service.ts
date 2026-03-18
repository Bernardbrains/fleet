import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IAlert, NewAlert } from '../alert.model';

export type PartialUpdateAlert = Partial<IAlert> & Pick<IAlert, 'id'>;

type RestOf<T extends IAlert | NewAlert> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestAlert = RestOf<IAlert>;

export type NewRestAlert = RestOf<NewAlert>;

export type PartialUpdateRestAlert = RestOf<PartialUpdateAlert>;

@Injectable()
export class AlertsService {
  readonly alertsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly alertsResource = httpResource<RestAlert[]>(() => {
    const params = this.alertsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of alert that have been fetched. It is updated when the alertsResource emits a new value.
   * In case of error while fetching the alerts, the signal is set to an empty array.
   */
  readonly alerts = computed(() =>
    (this.alertsResource.hasValue() ? this.alertsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/alerts');

  protected convertValueFromServer(restAlert: RestAlert): IAlert {
    return {
      ...restAlert,
      timestamp: restAlert.timestamp ? dayjs(restAlert.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class AlertService extends AlertsService {
  protected readonly http = inject(HttpClient);

  create(alert: NewAlert): Observable<IAlert> {
    const copy = this.convertValueFromClient(alert);
    return this.http.post<RestAlert>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(alert: IAlert): Observable<IAlert> {
    const copy = this.convertValueFromClient(alert);
    return this.http
      .put<RestAlert>(`${this.resourceUrl}/${encodeURIComponent(this.getAlertIdentifier(alert))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(alert: PartialUpdateAlert): Observable<IAlert> {
    const copy = this.convertValueFromClient(alert);
    return this.http
      .patch<RestAlert>(`${this.resourceUrl}/${encodeURIComponent(this.getAlertIdentifier(alert))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IAlert> {
    return this.http.get<RestAlert>(`${this.resourceUrl}/${encodeURIComponent(id)}`).pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IAlert[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestAlert[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getAlertIdentifier(alert: Pick<IAlert, 'id'>): number {
    return alert.id;
  }

  compareAlert(o1: Pick<IAlert, 'id'> | null, o2: Pick<IAlert, 'id'> | null): boolean {
    return o1 && o2 ? this.getAlertIdentifier(o1) === this.getAlertIdentifier(o2) : o1 === o2;
  }

  addAlertToCollectionIfMissing<Type extends Pick<IAlert, 'id'>>(
    alertCollection: Type[],
    ...alertsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const alerts: Type[] = alertsToCheck.filter(isPresent);
    if (alerts.length > 0) {
      const alertCollectionIdentifiers = alertCollection.map(alertItem => this.getAlertIdentifier(alertItem));
      const alertsToAdd = alerts.filter(alertItem => {
        const alertIdentifier = this.getAlertIdentifier(alertItem);
        if (alertCollectionIdentifiers.includes(alertIdentifier)) {
          return false;
        }
        alertCollectionIdentifiers.push(alertIdentifier);
        return true;
      });
      return [...alertsToAdd, ...alertCollection];
    }
    return alertCollection;
  }

  protected convertValueFromClient<T extends IAlert | NewAlert | PartialUpdateAlert>(alert: T): RestOf<T> {
    return {
      ...alert,
      timestamp: alert.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestAlert): IAlert {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestAlert[]): IAlert[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
