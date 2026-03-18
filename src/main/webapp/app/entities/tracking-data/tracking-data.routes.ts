import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import TrackingDataResolve from './route/tracking-data-routing-resolve.service';

const trackingDataRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/tracking-data').then(m => m.TrackingData),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/tracking-data-detail').then(m => m.TrackingDataDetail),
    resolve: {
      trackingData: TrackingDataResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/tracking-data-update').then(m => m.TrackingDataUpdate),
    resolve: {
      trackingData: TrackingDataResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/tracking-data-update').then(m => m.TrackingDataUpdate),
    resolve: {
      trackingData: TrackingDataResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default trackingDataRoute;
