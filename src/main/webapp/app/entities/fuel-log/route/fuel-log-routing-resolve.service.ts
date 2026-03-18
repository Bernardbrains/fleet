import { HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, Router } from '@angular/router';

import { EMPTY, Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { IFuelLog } from '../fuel-log.model';
import { FuelLogService } from '../service/fuel-log.service';

const fuelLogResolve = (route: ActivatedRouteSnapshot): Observable<null | IFuelLog> => {
  const id = route.params.id;
  if (id) {
    const router = inject(Router);
    const service = inject(FuelLogService);
    return service.find(id).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 404) {
          router.navigate(['404']);
        } else {
          router.navigate(['error']);
        }
        return EMPTY;
      }),
    );
  }

  return of(null);
};

export default fuelLogResolve;
