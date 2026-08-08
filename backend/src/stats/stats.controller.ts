import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { StatsService } from './stats.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from '../entities/user.entity';

@Controller('api')
@UseGuards(JwtAuthGuard, RolesGuard)
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('numbers/top')
  @Roles(UserRole.REPORTER, UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async getTopNumbers(@Query('limit') limit?: string) {
    const limitNum = limit ? parseInt(limit, 10) : 10;
    return this.statsService.getTopOffendingNumbers(limitNum);
  }

  @Get('numbers/:number/stats')
  @Roles(UserRole.REPORTER, UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async getNumberStats(@Param('number') phoneNumber: string) {
    return this.statsService.getNumberStats(phoneNumber);
  }

  @Get('categories/stats')
  @Roles(UserRole.ANALYST, UserRole.MODERATOR, UserRole.ADMIN)
  async getCategoryStats() {
    return this.statsService.getCategoryStats();
  }
}
