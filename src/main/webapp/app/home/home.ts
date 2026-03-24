import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { AccountService } from 'app/core/auth/account.service';
import { TranslateDirective } from 'app/shared/language';

@Component({
  selector: 'jhi-home',
  templateUrl: './home.html',
  styleUrl: './home.scss',
  imports: [CommonModule, TranslateDirective, TranslateModule, RouterLink],
})
export default class Home implements OnInit {
  public readonly account = inject(AccountService).account;
  private readonly router = inject(Router);

  // Dashboard metrics
  totalTrips = signal(247);
  totalRevenue = signal(1245800);
  activeVehicles = signal(18);
  activeDrivers = signal(21);
  upcomingTrips = signal(12);
  completedTrips = signal(45);
  newAlerts = signal(3);
  avgRating = signal(4.8);

  // Percentage changes
  tripsChange = signal('+15%');
  revenueChange = signal('+8.4%');
  vehiclesChange = signal('+2');
  driversChange = signal('+1');

  // Chart data
  chartLabels = signal(['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun']);
  chartData = signal([45000, 52000, 48000, 61000, 55000, 72000]);

  // Upcoming trips
  upcomingTripsList = signal([
    { id: 1, name: 'Nairobi - Mombasa', date: 'Mar 27', driver: 'John Kimani', status: 'Scheduled' },
    { id: 2, name: 'Nakuru - Eldoret', date: 'Mar 28', driver: 'Mary Ochieng', status: 'Scheduled' },
    { id: 3, name: 'Kericho - Kisii', date: 'Mar 29', driver: 'David Kipchoge', status: 'In Progress' },
    { id: 4, name: 'Kisumu - Nairobi', date: 'Mar 30', driver: 'Lucy Kariuki', status: 'Scheduled' },
    { id: 5, name: 'Nyanza - Rift Valley', date: 'Apr 1', driver: 'Peter Musyoka', status: 'Scheduled' },
  ]);

  // Recent transactions
  recentTrips = signal([
    { id: 1, route: 'Nairobi - Mombasa', revenue: 15000, driver: 'John K.', status: 'completed', date: '22 Mar' },
    { id: 2, route: 'Nakuru - Kisumu', revenue: 12500, driver: 'Mary O.', status: 'completed', date: '21 Mar' },
    { id: 3, route: 'Eldoret - Kericho', revenue: 8900, driver: 'David K.', status: 'completed', date: '20 Mar' },
    { id: 4, route: 'Mombasa - Nairobi', revenue: 18000, driver: 'Lucy K.', status: 'in-progress', date: '19 Mar' },
  ]);

  // Alerts and issues
  alerts = signal([
    { id: 1, type: 'Vehicle Maintenance', message: 'Vehicle KCB 123X requires scheduled maintenance', date: '23 Feb, 10:30' },
    { id: 2, type: 'Route Deviation', message: 'Trip NAI-MOM-001 deviated 15km from planned route', date: '22 Feb, 14:20' },
    { id: 3, type: 'Fuel Issue', message: 'Vehicle KCB-456Y fuel consumption anomaly detected', date: '21 Feb, 09:15' },
  ]);

  ngOnInit(): void {
    // Load actual data from services in a real application
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    // Placeholder for API calls to fetch dashboard data
    // In production, inject services like TripService, VehicleService, DriverService
  }

  login(): void {
    this.router.navigate(['/login']);
  }

  getStatusClass(status: string): string {
    return status === 'completed' ? 'success' : status === 'in-progress' ? 'primary' : 'secondary';
  }
}
