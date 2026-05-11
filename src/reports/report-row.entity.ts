import { Column, CreateDateColumn, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Example time-oriented reporting row. In production, partition this table
 * by RANGE (report_month) for monthly rollups (see README / database/rls-notes.sql).
 */
@Entity('report_rows')
@Index('ix_report_rows_tenant_month', ['tenantId', 'reportMonth'])
export class ReportRow {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id' })
  tenantId!: string;

  /** First day of month (YYYY-MM-01) */
  @Column({ type: 'date', name: 'report_month' })
  reportMonth!: string;

  @Column({ name: 'metric_name' })
  metricName!: string;

  @Column({ type: 'numeric', precision: 18, scale: 4, default: 0 })
  metricValue!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
