import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import CargoResolve from './route/cargo-routing-resolve.service';

const cargoRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/cargo').then(m => m.Cargo),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/cargo-detail').then(m => m.CargoDetail),
    resolve: {
      cargo: CargoResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/cargo-update').then(m => m.CargoUpdate),
    resolve: {
      cargo: CargoResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/cargo-update').then(m => m.CargoUpdate),
    resolve: {
      cargo: CargoResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default cargoRoute;
