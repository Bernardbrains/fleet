import { Routes } from '@angular/router';

import { ASC } from 'app/config/navigation.constants';
import { UserRouteAccessService } from 'app/core/auth/user-route-access.service';

import SensorResolve from './route/sensor-routing-resolve.service';

const sensorRoute: Routes = [
  {
    path: '',
    loadComponent: () => import('./list/sensor').then(m => m.Sensor),
    data: {
      defaultSort: `id,${ASC}`,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/view',
    loadComponent: () => import('./detail/sensor-detail').then(m => m.SensorDetail),
    resolve: {
      sensor: SensorResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: 'new',
    loadComponent: () => import('./update/sensor-update').then(m => m.SensorUpdate),
    resolve: {
      sensor: SensorResolve,
    },
    canActivate: [UserRouteAccessService],
  },
  {
    path: ':id/edit',
    loadComponent: () => import('./update/sensor-update').then(m => m.SensorUpdate),
    resolve: {
      sensor: SensorResolve,
    },
    canActivate: [UserRouteAccessService],
  },
];

export default sensorRoute;
