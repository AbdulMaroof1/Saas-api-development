import { Body, Controller, Headers, Post, BadRequestException } from '@nestjs/common';
import { ApiHeader, ApiOperation, ApiTags } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';

class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(6) password!: string;
}

@ApiTags('auth')
@Controller({ path: 'auth', version: '1' })
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Login and receive a JWT for a tenant' })
  @ApiHeader({ name: 'x-tenant-id', required: true, description: 'Tenant UUID' })
  login(@Headers('x-tenant-id') tenantId: string, @Body() dto: LoginDto) {
    if (!tenantId) {
      throw new BadRequestException('Header x-tenant-id is required');
    }
    return this.auth.login(dto.email, dto.password, tenantId);
  }
}
