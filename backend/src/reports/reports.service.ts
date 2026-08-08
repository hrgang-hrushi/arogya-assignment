import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpamReport } from '../entities/spam-report.entity';
import { User, UserRole } from '../entities/user.entity';
import { CreateReportDto, ReclassifyReportDto } from '../dto/report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(SpamReport)
    private reportsRepository: Repository<SpamReport>,
  ) {}

  async createReport(createReportDto: CreateReportDto, user: User): Promise<SpamReport> {
    // Normalize phone number format (trim whitespace)
    const normalizedPhone = createReportDto.phoneNumber.trim();

    const report = this.reportsRepository.create({
      reporterId: user.id,
      phoneNumber: normalizedPhone,
      category: createReportDto.category,
      notes: createReportDto.notes,
      isInvalid: false,
    });

    const savedReport = await this.reportsRepository.save(report);

    // Fetch complete saved report with reporter relation
    return this.reportsRepository.findOne({
      where: { id: savedReport.id },
      relations: ['reporter', 'reporter.profile'],
    });
  }

  async getReportsForUser(user: User): Promise<SpamReport[]> {
    // DYNAMIC RBAC QUERY ENFORCEMENT:
    // Reporter can only view their own submitted reports
    // Analyst, Moderator, Admin view full system-wide reports feed
    if (user.role === UserRole.REPORTER) {
      return this.reportsRepository.find({
        where: { reporterId: user.id },
        order: { createdAt: 'DESC' },
        relations: ['reporter', 'reporter.profile'],
      });
    }

    // Analyst, Moderator, Admin see all reports
    return this.reportsRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['reporter', 'reporter.profile'],
    });
  }

  async getReportById(id: string, user: User): Promise<SpamReport> {
    const report = await this.reportsRepository.findOne({
      where: { id },
      relations: ['reporter', 'reporter.profile'],
    });

    if (!report) {
      throw new NotFoundException(`Spam report with ID ${id} not found`);
    }

    // Permission check
    if (user.role === UserRole.REPORTER && report.reporterId !== user.id) {
      throw new ForbiddenException('You do not have permission to access another user report');
    }

    return report;
  }

  async reclassifyReport(id: string, dto: ReclassifyReportDto, user: User): Promise<SpamReport> {
    const report = await this.reportsRepository.findOne({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Spam report with ID ${id} not found`);
    }

    // Update fields if provided
    if (dto.category !== undefined) {
      report.category = dto.category;
    }

    if (dto.isInvalid !== undefined) {
      report.isInvalid = dto.isInvalid;
    }

    if (dto.notes !== undefined) {
      report.notes = dto.notes;
    }

    // Save changes to database. This will execute an UPDATE statement, which fires PostgreSQL trigger trg_spam_report_change
    // to recalculate rollups for both old and new category / number stats!
    await this.reportsRepository.save(report);

    return this.reportsRepository.findOne({
      where: { id },
      relations: ['reporter', 'reporter.profile'],
    });
  }
}
