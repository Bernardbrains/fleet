import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IDriver, NewDriver } from '../driver.model';

export type PartialUpdateDriver = Partial<IDriver> & Pick<IDriver, 'id'>;

@Injectable()
export class DriversService {
  readonly driversParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly driversResource = httpResource<IDriver[]>(() => {
    const params = this.driversParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of driver that have been fetched. It is updated when the driversResource emits a new value.
   * In case of error while fetching the drivers, the signal is set to an empty array.
   */
  readonly drivers = computed(() => (this.driversResource.hasValue() ? this.driversResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/drivers');
}

@Injectable({ providedIn: 'root' })
export class DriverService extends DriversService {
  protected readonly http = inject(HttpClient);

  create(driver: NewDriver): Observable<IDriver> {
    return this.http.post<IDriver>(this.resourceUrl, driver);
  }

  update(driver: IDriver): Observable<IDriver> {
    return this.http.put<IDriver>(`${this.resourceUrl}/${encodeURIComponent(this.getDriverIdentifier(driver))}`, driver);
  }

  partialUpdate(driver: PartialUpdateDriver): Observable<IDriver> {
    return this.http.patch<IDriver>(`${this.resourceUrl}/${encodeURIComponent(this.getDriverIdentifier(driver))}`, driver);
  }

  find(id: number): Observable<IDriver> {
    return this.http.get<IDriver>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<IDriver[]>> {
    const options = createRequestOption(req);
    return this.http.get<IDriver[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getDriverIdentifier(driver: Pick<IDriver, 'id'>): number {
    return driver.id;
  }

  compareDriver(o1: Pick<IDriver, 'id'> | null, o2: Pick<IDriver, 'id'> | null): boolean {
    return o1 && o2 ? this.getDriverIdentifier(o1) === this.getDriverIdentifier(o2) : o1 === o2;
  }

  addDriverToCollectionIfMissing<Type extends Pick<IDriver, 'id'>>(
    driverCollection: Type[],
    ...driversToCheck: (Type | null | undefined)[]
  ): Type[] {
    const drivers: Type[] = driversToCheck.filter(isPresent);
    if (drivers.length > 0) {
      const driverCollectionIdentifiers = driverCollection.map(driverItem => this.getDriverIdentifier(driverItem));
      const driversToAdd = drivers.filter(driverItem => {
        const driverIdentifier = this.getDriverIdentifier(driverItem);
        if (driverCollectionIdentifiers.includes(driverIdentifier)) {
          return false;
        }
        driverCollectionIdentifiers.push(driverIdentifier);
        return true;
      });
      return [...driversToAdd, ...driverCollection];
    }
    return driverCollection;
  }
}
