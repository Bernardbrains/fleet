import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import FuelLogResolve from './route/fuel-log-routing-resolve.service';

const fuelLogRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/fuel-log').then(m => m.FuelLog),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/fuel-log-detail').then(m => m.FuelLogDetail),
    resolve: {
      fuelLog: FuelLogResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/fuel-log-update').then(m => m.FuelLogUpdate),
    resolve: {
      fuelLog: FuelLogResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/fuel-log-update').then(m => m.FuelLogUpdate),
    resolve: {
      fuelLog: FuelLogResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default fuelLogRoute;
