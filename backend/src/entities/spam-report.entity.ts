import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';

export enum ReportCategory {
  ROBOCALL = 'robocall',
  SCAM = 'scam',
  TELEMARKETING = 'telemarketing',
  PHISHING = 'phishing',
  DEBT_COLLECTION = 'debt_collection',
  OTHER = 'other',
}

@Entity({ name: 'spam_reports', schema: 'app' })
export class SpamReport {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'reporter_id' })
  reporterId: string;

  @ManyToOne(() => User, (user) => user.reports, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporter_id' })
  reporter: User;

  @Column({ name: 'phone_number' })
  phoneNumber: string;

  @Column({ type: 'enum', enum: ReportCategory })
  category: ReportCategory;

  @Column({ nullable: true })
  notes: string;

  @Column({ name: 'is_invalid', default: false })
  isInvalid: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
