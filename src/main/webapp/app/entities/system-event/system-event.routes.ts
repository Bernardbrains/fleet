import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import SystemEventResolve from './route/system-event-routing-resolve.service';

const systemEventRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/system-event').then(m => m.SystemEvent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/system-event-detail').then(m => m.SystemEventDetail),
    resolve: {
      systemEvent: SystemEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/system-event-update').then(m => m.SystemEventUpdate),
    resolve: {
      systemEvent: SystemEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/system-event-update').then(m => m.SystemEventUpdate),
    resolve: {
      systemEvent: SystemEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default systemEventRoute;
