import { Entity, PrimaryColumn, Column } from 'typeorm';

@Entity({ name: 'number_stats', schema: 'app' })
export class NumberStats {
  @PrimaryColumn({ name: 'phone_number' })
  phoneNumber: string;

  @Column({ name: 'total_reports', default: 0 })
  totalReports: number;

  @Column({ name: 'count_robocall', default: 0 })
  countRobocall: number;

  @Column({ name: 'count_scam', default: 0 })
  countScam: number;

  @Column({ name: 'count_telemarketing', default: 0 })
  countTelemarketing: number;

  @Column({ name: 'count_phishing', default: 0 })
  countPhishing: number;

  @Column({ name: 'count_debt_collection', default: 0 })
  countDebtCollection: number;

  @Column({ name: 'count_other', default: 0 })
  countOther: number;

  @Column({ name: 'distinct_reporters', default: 0 })
  distinctReporters: number;

  @Column({ name: 'first_seen', type: 'timestamp with time zone', nullable: true })
  firstSeen: Date;

  @Column({ name: 'last_seen', type: 'timestamp with time zone', nullable: true })
  lastSeen: Date;

  @Column({ name: 'spam_confidence', type: 'numeric', precision: 3, scale: 2, default: 0.0 })
  spamConfidence: number;
}
