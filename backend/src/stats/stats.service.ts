import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NumberStats } from '../entities/number-stats.entity';
import { CategoryStats } from '../entities/category-stats.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(NumberStats)
    private numberStatsRepository: Repository<NumberStats>,
    @InjectRepository(CategoryStats)
    private categoryStatsRepository: Repository<CategoryStats>,
  ) {}

  async getNumberStats(phoneNumber: string): Promise<NumberStats> {
    const stats = await this.numberStatsRepository.findOne({
      where: { phoneNumber: phoneNumber.trim() },
    });

    if (!stats) {
      throw new NotFoundException(`No spam reports recorded for phone number ${phoneNumber}`);
    }

    return stats;
  }

  async getTopOffendingNumbers(limit: number = 10): Promise<NumberStats[]> {
    return this.numberStatsRepository.find({
      order: {
        totalReports: 'DESC',
        spamConfidence: 'DESC',
      },
      take: limit,
    });
  }

  async getCategoryStats(): Promise<CategoryStats[]> {
    return this.categoryStatsRepository.find({
      order: {
        totalReports: 'DESC',
      },
    });
  }
}
