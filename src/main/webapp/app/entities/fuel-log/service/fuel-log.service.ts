import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IFuelLog, NewFuelLog } from '../fuel-log.model';

export type PartialUpdateFuelLog = Partial<IFuelLog> & Pick<IFuelLog, 'id'>;

type RestOf<T extends IFuelLog | NewFuelLog> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestFuelLog = RestOf<IFuelLog>;

export type NewRestFuelLog = RestOf<NewFuelLog>;

export type PartialUpdateRestFuelLog = RestOf<PartialUpdateFuelLog>;

@Injectable()
export class FuelLogsService {
  readonly fuelLogsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly fuelLogsResource = httpResource<RestFuelLog[]>(() => {
    const params = this.fuelLogsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of fuelLog that have been fetched. It is updated when the fuelLogsResource emits a new value.
   * In case of error while fetching the fuelLogs, the signal is set to an empty array.
   */
  readonly fuelLogs = computed(() =>
    (this.fuelLogsResource.hasValue() ? this.fuelLogsResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/fuel-logs');

  protected convertValueFromServer(restFuelLog: RestFuelLog): IFuelLog {
    return {
      ...restFuelLog,
      timestamp: restFuelLog.timestamp ? dayjs(restFuelLog.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class FuelLogService extends FuelLogsService {
  protected readonly http = inject(HttpClient);

  create(fuelLog: NewFuelLog): Observable<IFuelLog> {
    const copy = this.convertValueFromClient(fuelLog);
    return this.http.post<RestFuelLog>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(fuelLog: IFuelLog): Observable<IFuelLog> {
    const copy = this.convertValueFromClient(fuelLog);
    return this.http
      .put<RestFuelLog>(`${this.resourceUrl}/${encodeURIComponent(this.getFuelLogIdentifier(fuelLog))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(fuelLog: PartialUpdateFuelLog): Observable<IFuelLog> {
    const copy = this.convertValueFromClient(fuelLog);
    return this.http
      .patch<RestFuelLog>(`${this.resourceUrl}/${encodeURIComponent(this.getFuelLogIdentifier(fuelLog))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IFuelLog> {
    return this.http
      .get<RestFuelLog>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IFuelLog[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestFuelLog[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getFuelLogIdentifier(fuelLog: Pick<IFuelLog, 'id'>): number {
    return fuelLog.id;
  }

  compareFuelLog(o1: Pick<IFuelLog, 'id'> | null, o2: Pick<IFuelLog, 'id'> | null): boolean {
    return o1 && o2 ? this.getFuelLogIdentifier(o1) === this.getFuelLogIdentifier(o2) : o1 === o2;
  }

  addFuelLogToCollectionIfMissing<Type extends Pick<IFuelLog, 'id'>>(
    fuelLogCollection: Type[],
    ...fuelLogsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const fuelLogs: Type[] = fuelLogsToCheck.filter(isPresent);
    if (fuelLogs.length > 0) {
      const fuelLogCollectionIdentifiers = fuelLogCollection.map(fuelLogItem => this.getFuelLogIdentifier(fuelLogItem));
      const fuelLogsToAdd = fuelLogs.filter(fuelLogItem => {
        const fuelLogIdentifier = this.getFuelLogIdentifier(fuelLogItem);
        if (fuelLogCollectionIdentifiers.includes(fuelLogIdentifier)) {
          return false;
        }
        fuelLogCollectionIdentifiers.push(fuelLogIdentifier);
        return true;
      });
      return [...fuelLogsToAdd, ...fuelLogCollection];
    }
    return fuelLogCollection;
  }

  protected convertValueFromClient<T extends IFuelLog | NewFuelLog | PartialUpdateFuelLog>(fuelLog: T): RestOf<T> {
    return {
      ...fuelLog,
      timestamp: fuelLog.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestFuelLog): IFuelLog {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestFuelLog[]): IFuelLog[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
