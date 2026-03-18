import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IVehicle, NewVehicle } from '../vehicle.model';

export type PartialUpdateVehicle = Partial<IVehicle> & Pick<IVehicle, 'id'>;

@Injectable()
export class VehiclesService {
  readonly vehiclesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly vehiclesResource = httpResource<IVehicle[]>(() => {
    const params = this.vehiclesParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of vehicle that have been fetched. It is updated when the vehiclesResource emits a new value.
   * In case of error while fetching the vehicles, the signal is set to an empty array.
   */
  readonly vehicles = computed(() => (this.vehiclesResource.hasValue() ? this.vehiclesResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/vehicles');
}

@Injectable({ providedIn: 'root' })
export class VehicleService extends VehiclesService {
  protected readonly http = inject(HttpClient);

  create(vehicle: NewVehicle): Observable<IVehicle> {
    return this.http.post<IVehicle>(this.resourceUrl, vehicle);
  }

  update(vehicle: IVehicle): Observable<IVehicle> {
    return this.http.put<IVehicle>(`${this.resourceUrl}/${encodeURIComponent(this.getVehicleIdentifier(vehicle))}`, vehicle);
  }

  partialUpdate(vehicle: PartialUpdateVehicle): Observable<IVehicle> {
    return this.http.patch<IVehicle>(`${this.resourceUrl}/${encodeURIComponent(this.getVehicleIdentifier(vehicle))}`, vehicle);
  }

  find(id: number): Observable<IVehicle> {
    return this.http.get<IVehicle>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<IVehicle[]>> {
    const options = createRequestOption(req);
    return this.http.get<IVehicle[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getVehicleIdentifier(vehicle: Pick<IVehicle, 'id'>): number {
    return vehicle.id;
  }

  compareVehicle(o1: Pick<IVehicle, 'id'> | null, o2: Pick<IVehicle, 'id'> | null): boolean {
    return o1 && o2 ? this.getVehicleIdentifier(o1) === this.getVehicleIdentifier(o2) : o1 === o2;
  }

  addVehicleToCollectionIfMissing<Type extends Pick<IVehicle, 'id'>>(
    vehicleCollection: Type[],
    ...vehiclesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const vehicles: Type[] = vehiclesToCheck.filter(isPresent);
    if (vehicles.length > 0) {
      const vehicleCollectionIdentifiers = vehicleCollection.map(vehicleItem => this.getVehicleIdentifier(vehicleItem));
      const vehiclesToAdd = vehicles.filter(vehicleItem => {
        const vehicleIdentifier = this.getVehicleIdentifier(vehicleItem);
        if (vehicleCollectionIdentifiers.includes(vehicleIdentifier)) {
          return false;
        }
        vehicleCollectionIdentifiers.push(vehicleIdentifier);
        return true;
      });
      return [...vehiclesToAdd, ...vehicleCollection];
    }
    return vehicleCollection;
  }
}
