import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import RoutePointResolve from './route/route-point-routing-resolve.service';

const routePointRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/route-point').then(m => m.RoutePoint),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/route-point-detail').then(m => m.RoutePointDetail),
    resolve: {
      routePoint: RoutePointResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/route-point-update').then(m => m.RoutePointUpdate),
    resolve: {
      routePoint: RoutePointResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/route-point-update').then(m => m.RoutePointUpdate),
    resolve: {
      routePoint: RoutePointResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default routePointRoute;
