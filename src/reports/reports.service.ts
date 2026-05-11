import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';
import type { ParseXmlJob } from './reports.processor';

@Injectable()
export class ReportsService {
  constructor(@InjectQueue('heavy') private readonly heavy: Queue) {}

  enqueueXmlParse(tenantId: string, xml: string) {
    return this.heavy.add(
      'parse-xml',
      { tenantId, xml } satisfies ParseXmlJob,
      { removeOnComplete: 100, removeOnFail: 500 },
    );
  }
}
