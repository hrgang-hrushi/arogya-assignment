import { Controller, Post, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto, ReclassifyReportDto } from '../dto/report.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import { User, UserRole } from '../entities/user.entity';

@Controller('api/reports')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Post()
  @Roles(UserRole.REPORTER, UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async createReport(
    @Body() createReportDto: CreateReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportsService.createReport(createReportDto, user);
  }

  @Get()
  @Roles(UserRole.REPORTER, UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async getReports(@CurrentUser() user: User) {
    return this.reportsService.getReportsForUser(user);
  }

  @Get(':id')
  @Roles(UserRole.REPORTER, UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async getReportById(
    @Param('id') id: string,
    @CurrentUser() user: User,
  ) {
    return this.reportsService.getReportById(id, user);
  }

  @Patch(':id')
  @Roles(UserRole.MODERATOR, UserRole.ADMIN)
  async reclassifyReport(
    @Param('id') id: string,
    @Body() dto: ReclassifyReportDto,
    @CurrentUser() user: User,
  ) {
    return this.reportsService.reclassifyReport(id, dto, user);
  }
}
