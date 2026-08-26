import { Injectable } from '@nestjs/common';
import { DashboardLibrary } from '../library/dashboard.library';

@Injectable()
export class DashboardService {
  constructor(private readonly dashboardLibrary: DashboardLibrary) {}

  getSummary() {
    return this.dashboardLibrary.getSummary();
  }

  getTopPendingCustomers(limit: number) {
    return this.dashboardLibrary.getTopPendingCustomers(limit);
  }
}
