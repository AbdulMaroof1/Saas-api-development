import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SkipThrottle } from '@nestjs/throttler';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { SeedService } from './seed.service';

class SeedQueryDto {
  @IsOptional() @IsString() tenantSlug?: string;
  @IsOptional() @IsString() tenantName?: string;
  @IsOptional() @IsString() userEmail?: string;
  @IsOptional() @IsString() userPassword?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(50) productCount?: number;
}

@ApiTags('seed')
@SkipThrottle()
@Controller({ path: 'seed', version: '1' })
export class SeedController {
  constructor(private readonly seed: SeedService) {}

  @Get('sql')
  @ApiOperation({
    summary:
      'Return SQL INSERT statements to seed tenants, users, and products (for API testing)',
  })
  @ApiQuery({ name: 'tenantSlug', required: false })
  @ApiQuery({ name: 'tenantName', required: false })
  @ApiQuery({ name: 'userEmail', required: false })
  @ApiQuery({ name: 'userPassword', required: false })
  @ApiQuery({ name: 'productCount', required: false, type: Number })
  async sql(@Query() q: SeedQueryDto) {
    return this.seed.buildSql(q);
  }
}
