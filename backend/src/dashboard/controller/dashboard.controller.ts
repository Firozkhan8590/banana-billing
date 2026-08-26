import { Controller, Get, Query, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { DashboardService } from '../service/dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  // GET /dashboard/summary
  @Get('summary')
  getSummary() {
    return this.dashboardService.getSummary();
  }

  // GET /dashboard/top-pending-customers?limit=10
  @Get('top-pending-customers')
  getTopPendingCustomers(
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ) {
    return this.dashboardService.getTopPendingCustomers(limit);
  }
}
