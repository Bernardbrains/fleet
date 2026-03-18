import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import TripResolve from './route/trip-routing-resolve.service';

const tripRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/trip').then(m => m.Trip),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/trip-detail').then(m => m.TripDetail),
    resolve: {
      trip: TripResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/trip-update').then(m => m.TripUpdate),
    resolve: {
      trip: TripResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/trip-update').then(m => m.TripUpdate),
    resolve: {
      trip: TripResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default tripRoute;
