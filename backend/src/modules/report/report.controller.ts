import { Controller, Get } from '@nestjs/common';
import { ReportService } from './report.service';

@Controller('report')
export class ReportController {
    constructor(private readonly reportService: ReportService) {
        console.log('ReportController initialized');
    }

    @Get('dashboard')
    getDashboardStats() {
        return this.reportService.getDashboardStats();
    }

    @Get('test')
    test() {
        return { message: 'Report module is working' };
    }

    @Get('stats')
    getSalesStats() {
        return this.reportService.getSalesStats();
    }
}
