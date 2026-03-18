import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import DoorEventResolve from './route/door-event-routing-resolve.service';

const doorEventRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/door-event').then(m => m.DoorEvent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/door-event-detail').then(m => m.DoorEventDetail),
    resolve: {
      doorEvent: DoorEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/door-event-update').then(m => m.DoorEventUpdate),
    resolve: {
      doorEvent: DoorEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/door-event-update').then(m => m.DoorEventUpdate),
    resolve: {
      doorEvent: DoorEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default doorEventRoute;
