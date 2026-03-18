import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ISensor, NewSensor } from '../sensor.model';

export type PartialUpdateSensor = Partial<ISensor> & Pick<ISensor, 'id'>;

@Injectable()
export class SensorsService {
  readonly sensorsParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly sensorsResource = httpResource<ISensor[]>(() => {
    const params = this.sensorsParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of sensor that have been fetched. It is updated when the sensorsResource emits a new value.
   * In case of error while fetching the sensors, the signal is set to an empty array.
   */
  readonly sensors = computed(() => (this.sensorsResource.hasValue() ? this.sensorsResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/sensors');
}

@Injectable({ providedIn: 'root' })
export class SensorService extends SensorsService {
  protected readonly http = inject(HttpClient);

  create(sensor: NewSensor): Observable<ISensor> {
    return this.http.post<ISensor>(this.resourceUrl, sensor);
  }

  update(sensor: ISensor): Observable<ISensor> {
    return this.http.put<ISensor>(`${this.resourceUrl}/${encodeURIComponent(this.getSensorIdentifier(sensor))}`, sensor);
  }

  partialUpdate(sensor: PartialUpdateSensor): Observable<ISensor> {
    return this.http.patch<ISensor>(`${this.resourceUrl}/${encodeURIComponent(this.getSensorIdentifier(sensor))}`, sensor);
  }

  find(id: number): Observable<ISensor> {
    return this.http.get<ISensor>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<ISensor[]>> {
    const options = createRequestOption(req);
    return this.http.get<ISensor[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getSensorIdentifier(sensor: Pick<ISensor, 'id'>): number {
    return sensor.id;
  }

  compareSensor(o1: Pick<ISensor, 'id'> | null, o2: Pick<ISensor, 'id'> | null): boolean {
    return o1 && o2 ? this.getSensorIdentifier(o1) === this.getSensorIdentifier(o2) : o1 === o2;
  }

  addSensorToCollectionIfMissing<Type extends Pick<ISensor, 'id'>>(
    sensorCollection: Type[],
    ...sensorsToCheck: (Type | null | undefined)[]
  ): Type[] {
    const sensors: Type[] = sensorsToCheck.filter(isPresent);
    if (sensors.length > 0) {
      const sensorCollectionIdentifiers = sensorCollection.map(sensorItem => this.getSensorIdentifier(sensorItem));
      const sensorsToAdd = sensors.filter(sensorItem => {
        const sensorIdentifier = this.getSensorIdentifier(sensorItem);
        if (sensorCollectionIdentifiers.includes(sensorIdentifier)) {
          return false;
        }
        sensorCollectionIdentifiers.push(sensorIdentifier);
        return true;
      });
      return [...sensorsToAdd, ...sensorCollection];
    }
    return sensorCollection;
  }
}
