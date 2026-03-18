import { HttpClient, HttpResponse, httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';

import dayjs from 'dayjs/esm';
import { Observable, map } from 'rxjs';

import { ApplicationConfigService } from 'app/core/config/application-config.service';
import { createRequestOption } from 'app/core/request/request-util';
import { isPresent } from 'app/core/util/operators';
import { IVehicleState, NewVehicleState } from '../vehicle-state.model';

export type PartialUpdateVehicleState = Partial<IVehicleState> & Pick<IVehicleState, 'id'>;

type RestOf<T extends IVehicleState | NewVehicleState> = Omit<T, 'timestamp'> & {
  timestamp?: string | null;
};

export type RestVehicleState = RestOf<IVehicleState>;

export type NewRestVehicleState = RestOf<NewVehicleState>;

export type PartialUpdateRestVehicleState = RestOf<PartialUpdateVehicleState>;

@Injectable()
export class VehicleStatesService {
  readonly vehicleStatesParams = signal<Record<string, string | number | boolean | readonly (string | number | boolean)[]> | undefined>(
    undefined,
  );
  readonly vehicleStatesResource = httpResource<RestVehicleState[]>(() => {
    const params = this.vehicleStatesParams();
    if (!params) {
      return undefined;
    }
    return { url: this.resourceUrl, params };
  });
  /**
   * This signal holds the list of vehicleState that have been fetched. It is updated when the vehicleStatesResource emits a new value.
   * In case of error while fetching the vehicleStates, the signal is set to an empty array.
   */
  readonly vehicleStates = computed(() =>
    (this.vehicleStatesResource.hasValue() ? this.vehicleStatesResource.value() : []).map(item => this.convertValueFromServer(item)),
  );
  protected readonly applicationConfigService = inject(ApplicationConfigService);
  protected readonly resourceUrl = this.applicationConfigService.getEndpointFor('api/vehicle-states');

  protected convertValueFromServer(restVehicleState: RestVehicleState): IVehicleState {
    return {
      ...restVehicleState,
      timestamp: restVehicleState.timestamp ? dayjs(restVehicleState.timestamp) : undefined,
    };
  }
}

@Injectable({ providedIn: 'root' })
export class VehicleStateService extends VehicleStatesService {
  protected readonly http = inject(HttpClient);

  create(vehicleState: NewVehicleState): Observable<IVehicleState> {
    const copy = this.convertValueFromClient(vehicleState);
    return this.http.post<RestVehicleState>(this.resourceUrl, copy).pipe(map(res => this.convertResponseFromServer(res)));
  }

  update(vehicleState: IVehicleState): Observable<IVehicleState> {
    const copy = this.convertValueFromClient(vehicleState);
    return this.http
      .put<RestVehicleState>(`${this.resourceUrl}/${encodeURIComponent(this.getVehicleStateIdentifier(vehicleState))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  partialUpdate(vehicleState: PartialUpdateVehicleState): Observable<IVehicleState> {
    const copy = this.convertValueFromClient(vehicleState);
    return this.http
      .patch<RestVehicleState>(`${this.resourceUrl}/${encodeURIComponent(this.getVehicleStateIdentifier(vehicleState))}`, copy)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  find(id: number): Observable<IVehicleState> {
    return this.http
      .get<RestVehicleState>(`${this.resourceUrl}/${encodeURIComponent(id)}`)
      .pipe(map(res => this.convertResponseFromServer(res)));
  }

  query(req?: any): Observable<HttpResponse<IVehicleState[]>> {
    const options = createRequestOption(req);
    return this.http
      .get<RestVehicleState[]>(this.resourceUrl, { params: options, observe: 'response' })
      .pipe(map(res => res.clone({ body: this.convertResponseArrayFromServer(res.body!) })));
  }

  delete(id: number): Observable<undefined> {
    return this.http.delete<undefined>(`${this.resourceUrl}/${encodeURIComponent(id)}`);
  }

  getVehicleStateIdentifier(vehicleState: Pick<IVehicleState, 'id'>): number {
    return vehicleState.id;
  }

  compareVehicleState(o1: Pick<IVehicleState, 'id'> | null, o2: Pick<IVehicleState, 'id'> | null): boolean {
    return o1 && o2 ? this.getVehicleStateIdentifier(o1) === this.getVehicleStateIdentifier(o2) : o1 === o2;
  }

  addVehicleStateToCollectionIfMissing<Type extends Pick<IVehicleState, 'id'>>(
    vehicleStateCollection: Type[],
    ...vehicleStatesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const vehicleStates: Type[] = vehicleStatesToCheck.filter(isPresent);
    if (vehicleStates.length > 0) {
      const vehicleStateCollectionIdentifiers = vehicleStateCollection.map(vehicleStateItem =>
        this.getVehicleStateIdentifier(vehicleStateItem),
      );
      const vehicleStatesToAdd = vehicleStates.filter(vehicleStateItem => {
        const vehicleStateIdentifier = this.getVehicleStateIdentifier(vehicleStateItem);
        if (vehicleStateCollectionIdentifiers.includes(vehicleStateIdentifier)) {
          return false;
        }
        vehicleStateCollectionIdentifiers.push(vehicleStateIdentifier);
        return true;
      });
      return [...vehicleStatesToAdd, ...vehicleStateCollection];
    }
    return vehicleStateCollection;
  }

  protected convertValueFromClient<T extends IVehicleState | NewVehicleState | PartialUpdateVehicleState>(vehicleState: T): RestOf<T> {
    return {
      ...vehicleState,
      timestamp: vehicleState.timestamp?.toJSON() ?? null,
    };
  }

  protected convertResponseFromServer(res: RestVehicleState): IVehicleState {
    return this.convertValueFromServer(res);
  }

  protected convertResponseArrayFromServer(res: RestVehicleState[]): IVehicleState[] {
    return res.map(item => this.convertValueFromServer(item));
  }
}
