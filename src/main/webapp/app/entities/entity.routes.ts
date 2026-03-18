import { Routes } from '@angular/router';

const routes: Routes = [
  {
    path: 'authority',
    data: { pageTitle: 'fleetSystemApp.adminAuthority.home.title' },
    loadChildren: () => import('./admin/authority/authority.routes'),
  },
  {
    path: 'vehicle',
    data: { pageTitle: 'fleetSystemApp.vehicle.home.title' },
    loadChildren: () => import('./vehicle/vehicle.routes'),
  },
  {
    path: 'driver',
    data: { pageTitle: 'fleetSystemApp.driver.home.title' },
    loadChildren: () => import('./driver/driver.routes'),
  },
  {
    path: 'trip',
    data: { pageTitle: 'fleetSystemApp.trip.home.title' },
    loadChildren: () => import('./trip/trip.routes'),
  },
  {
    path: 'route-point',
    data: { pageTitle: 'fleetSystemApp.routePoint.home.title' },
    loadChildren: () => import('./route-point/route-point.routes'),
  },
  {
    path: 'tracking-data',
    data: { pageTitle: 'fleetSystemApp.trackingData.home.title' },
    loadChildren: () => import('./tracking-data/tracking-data.routes'),
  },
  {
    path: 'vehicle-state',
    data: { pageTitle: 'fleetSystemApp.vehicleState.home.title' },
    loadChildren: () => import('./vehicle-state/vehicle-state.routes'),
  },
  {
    path: 'fuel-log',
    data: { pageTitle: 'fleetSystemApp.fuelLog.home.title' },
    loadChildren: () => import('./fuel-log/fuel-log.routes'),
  },
  {
    path: 'cargo',
    data: { pageTitle: 'fleetSystemApp.cargo.home.title' },
    loadChildren: () => import('./cargo/cargo.routes'),
  },
  {
    path: 'cargo-event',
    data: { pageTitle: 'fleetSystemApp.cargoEvent.home.title' },
    loadChildren: () => import('./cargo-event/cargo-event.routes'),
  },
  {
    path: 'door-event',
    data: { pageTitle: 'fleetSystemApp.doorEvent.home.title' },
    loadChildren: () => import('./door-event/door-event.routes'),
  },
  {
    path: 'sensor',
    data: { pageTitle: 'fleetSystemApp.sensor.home.title' },
    loadChildren: () => import('./sensor/sensor.routes'),
  },
  {
    path: 'video-event',
    data: { pageTitle: 'fleetSystemApp.videoEvent.home.title' },
    loadChildren: () => import('./video-event/video-event.routes'),
  },
  {
    path: 'alert',
    data: { pageTitle: 'fleetSystemApp.alert.home.title' },
    loadChildren: () => import('./alert/alert.routes'),
  },
  {
    path: 'notification',
    data: { pageTitle: 'fleetSystemApp.notification.home.title' },
    loadChildren: () => import('./notification/notification.routes'),
  },
  {
    path: 'trip-analysis',
    data: { pageTitle: 'fleetSystemApp.tripAnalysis.home.title' },
    loadChildren: () => import('./trip-analysis/trip-analysis.routes'),
  },
  {
    path: 'system-event',
    data: { pageTitle: 'fleetSystemApp.systemEvent.home.title' },
    loadChildren: () => import('./system-event/system-event.routes'),
  },
  {
    path: 'user-management',
    data: { pageTitle: 'userManagement.home.title' },
    loadChildren: () => import('./admin/user-management/user-management.routes'),
  },
  /* jhipster-needle-add-entity-route - JHipster will add entity modules routes here */
];

export default routes;
