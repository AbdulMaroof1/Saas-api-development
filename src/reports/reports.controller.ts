import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ReportsService } from './reports.service';

class ParseXmlDto {
  @IsString()
  @IsNotEmpty()
  xml!: string;
}

@ApiTags('reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller({ path: 'reports', version: '1' })
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Post('parse-xml')
  @ApiOperation({
    summary: 'Enqueue heavy XML parse (BullMQ worker — async, durable)',
  })
  async parseXml(@CurrentUser('tenantId') tenantId: string, @Body() dto: ParseXmlDto) {
    const job = await this.reports.enqueueXmlParse(tenantId, dto.xml);
    return { jobId: job.id, status: 'queued' };
  }
}
