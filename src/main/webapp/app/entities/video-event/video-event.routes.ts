import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import VideoEventResolve from './route/video-event-routing-resolve.service';

const videoEventRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/video-event').then(m => m.VideoEvent),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/video-event-detail').then(m => m.VideoEventDetail),
    resolve: {
      videoEvent: VideoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/video-event-update').then(m => m.VideoEventUpdate),
    resolve: {
      videoEvent: VideoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/video-event-update').then(m => m.VideoEventUpdate),
    resolve: {
      videoEvent: VideoEventResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default videoEventRoute;
