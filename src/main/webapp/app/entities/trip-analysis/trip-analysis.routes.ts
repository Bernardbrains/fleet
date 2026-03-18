import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import TripAnalysisResolve from './route/trip-analysis-routing-resolve.service';

const tripAnalysisRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/trip-analysis').then(m => m.TripAnalysis),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/trip-analysis-detail').then(m => m.TripAnalysisDetail),
    resolve: {
      tripAnalysis: TripAnalysisResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/trip-analysis-update').then(m => m.TripAnalysisUpdate),
    resolve: {
      tripAnalysis: TripAnalysisResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/trip-analysis-update').then(m => m.TripAnalysisUpdate),
    resolve: {
      tripAnalysis: TripAnalysisResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default tripAnalysisRoute;
