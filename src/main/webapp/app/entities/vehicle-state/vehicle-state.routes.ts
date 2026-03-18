import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import VehicleStateResolve from './route/vehicle-state-routing-resolve.service';

const vehicleStateRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/vehicle-state').then(m => m.VehicleState),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/vehicle-state-detail').then(m => m.VehicleStateDetail),
    resolve: {
      vehicleState: VehicleStateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/vehicle-state-update').then(m => m.VehicleStateUpdate),
    resolve: {
      vehicleState: VehicleStateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/vehicle-state-update').then(m => m.VehicleStateUpdate),
    resolve: {
      vehicleState: VehicleStateResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default vehicleStateRoute;
