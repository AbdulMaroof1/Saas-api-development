import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { TenantsService } from './tenants.service';

class CreateTenantDto {
  @IsString() @IsNotEmpty() slug!: string;
  @IsString() @IsNotEmpty() name!: string;
  @IsOptional() @IsString() plan?: string;
}

@ApiTags('tenants')
@Controller({ path: 'tenants', version: '1' })
export class TenantsController {
  constructor(private readonly tenants: TenantsService) {}

  @Get()
  @ApiOperation({ summary: 'List all tenants (admin-only in real life)' })
  list() {
    return this.tenants.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Provision a new tenant' })
  create(@Body() dto: CreateTenantDto) {
    return this.tenants.create(dto);
  }
}
