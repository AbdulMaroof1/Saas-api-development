import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateProductDto {
  @ApiProperty() @IsString() @IsNotEmpty() sku!: string;
  @ApiProperty() @IsString() @IsNotEmpty() name!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;

  @ApiProperty({ example: 1999, description: 'Price in cents' })
  @IsInt()
  @Min(0)
  priceCents!: number;

  @ApiPropertyOptional({ enum: ['active', 'archived', 'draft'] })
  @IsOptional()
  @IsEnum(['active', 'archived', 'draft'])
  status?: 'active' | 'archived' | 'draft';
}

export class UpdateProductDto {
  @ApiPropertyOptional() @IsOptional() @IsString() name?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) priceCents?: number;
  @ApiPropertyOptional({ enum: ['active', 'archived', 'draft'] })
  @IsOptional()
  @IsEnum(['active', 'archived', 'draft'])
  status?: 'active' | 'archived' | 'draft';
}
