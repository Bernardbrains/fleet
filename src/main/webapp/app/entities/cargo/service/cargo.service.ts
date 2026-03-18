import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import { Observable } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { ICargo, NewCargo } from '../cargo.model';

export type PartialUpdateCargo = Partial<ICargo> & Pick<ICargo, 'id'>;

@Injectable()
export class CargosService {
  readonly cargosParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(undefined);
  readonly cargosResource = httpResource<ICargo[]>(() => {
    const params = this.cargosParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of cargo that have been fetched. It is updated when the cargosResource emits a new value.
   * In case of error while fetching the cargos, the signal is set to an empty array.
   */
  readonly cargos = computed(() => (this.cargosResource.hasValue() ? this.cargosResource.value() : []));
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/cargos');
}

@Injectable({ providedIn: 'root' })
export class CargoService extends CargosService {
  protected readonly http = inject(HttpClient);

  create(cargo: NewCargo): Observable<ICargo> {
    return this.http.post<ICargo>(this.resourceUrl, cargo);
  }

  update(cargo: ICargo): Observable<ICargo> {
    return this.http.put<ICargo>(`${this.resourceUrl}/${encodeURIComponent(this.getCargoIdentifier(cargo))}`, cargo);
  }

  partialUpdate(cargo: PartialUpdateCargo): Observable<ICargo> {
    return this.http.patch<ICargo>(`${this.resourceUrl}/${encodeURIComponent(this.getCargoIdentifier(cargo))}`, cargo);
  }

  find(id: number): Observable<ICargo> {
    return this.http.get<ICargo>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  query(req?: any): Observable<HttpResponse<ICargo[]>> {
    const options = createRequestOption(req);
    return this.http.get<ICargo[]>(this.resourceUrl, { params: options, observe: 'response' });
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getCargoIdentifier(cargo: Pick<ICargo, 'id'>): number {
    return cargo.id;
  }

  compareCargo(o1: Pick<ICargo, 'id'> | null, o2: Pick<ICargo, 'id'> | null): boolean {
    return o1 && o2 ? this.getCargoIdentifier(o1) === this.getCargoIdentifier(o2) : o1 === o2;
  }

  addCargoToCollectionIfMissing<Type extends Pick<ICargo, 'id'>>(
    cargoCollection: Type[],
    ...cargosToCheck: (Type | null | undefined)[]
  ): Type[] {
    const cargos: Type[] = cargosToCheck.filter(isPresent);
    if (cargos.length > 0) {
      const cargoCollectionIdentifiers = cargoCollection.map(cargoItem => this.getCargoIdentifier(cargoItem));
      const cargosToAdd = cargos.filter(cargoItem => {
        const cargoIdentifier = this.getCargoIdentifier(cargoItem);
        if (cargoCollectionIdentifiers.includes(cargoIdentifier)) {
          return false;
        }
        cargoCollectionIdentifiers.push(cargoIdentifier);
        return true;
      });
      return [...cargosToAdd, ...cargoCollection];
    }
    return cargoCollection;
  }
}
