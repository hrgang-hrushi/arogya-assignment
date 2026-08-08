import { Entity, PrimaryColumn, Column, UpdateDateColumn } from 'typeorm';
import { ReportCategory } from './spam-report.entity';

@Entity({ name: 'category_stats', schema: 'app' })
export class CategoryStats {
  @PrimaryColumn({ type: 'enum', enum: ReportCategory })
  category: ReportCategory;

  @Column({ name: 'total_reports', default: 0 })
  totalReports: number;

  @Column({ name: 'distinct_numbers', default: 0 })
  distinctNumbers: number;

  @UpdateDateColumn({ name: 'last_updated', type: 'timestamp with time zone' })
  lastUpdated: Date;
}
