import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import CargoEventResolve from './route/cargo-event-routing-resolve.service';

const cargoEventRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/cargo-event').then(m => m.CargoEvent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/cargo-event-detail').then(m => m.CargoEventDetail),
    resolve: {
      cargoEvent: CargoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/cargo-event-update').then(m => m.CargoEventUpdate),
    resolve: {
      cargoEvent: CargoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/cargo-event-update').then(m => m.CargoEventUpdate),
    resolve: {
      cargoEvent: CargoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default cargoEventRoute;
