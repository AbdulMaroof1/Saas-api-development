import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReportRow } from './report-row.entity';

export type ParseXmlJob = {
  tenantId: string;
  /** Simulated heavy XML payload */
  xml: string;
};

/**
 * Offloads CPU-heavy / slow work from the HTTP path (like XML parsing in SaaS imports).
 */
@Processor('heavy')
export class ReportsProcessor extends WorkerHost {
  private readonly logger = new Logger(ReportsProcessor.name);

  constructor(@InjectRepository(ReportRow) private readonly rows: Repository<ReportRow>) {
    super();
  }

  async process(job: Job<ParseXmlJob | { kind: string }>): Promise<unknown> {
    if (job.name === 'parse-xml') {
      const data = job.data as ParseXmlJob;
      this.logger.log(`parse-xml job ${job.id} for tenant ${data.tenantId}`);
      // Fake heavy work
      const tagCount = (data.xml.match(/</g) ?? []).length;
      const now = new Date();
      const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
      await this.rows.save(
        this.rows.create({
          tenantId: data.tenantId,
          reportMonth: month,
          metricName: 'xml_tag_count',
          metricValue: String(tagCount),
        }),
      );
      return { tagCount, reportMonth: month };
    }
    this.logger.warn(`Unknown job name: ${job.name}`);
    return { skipped: true };
  }
}
