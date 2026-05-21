import { IsString, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  courseId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  idempotencyKey?: string;
}

export class QueryOrderDto {
  @ApiProperty()
  @IsString()
  orderNumber: string;
}

export class RefundOrderDto {
  @ApiProperty()
  @IsString()
  orderNumber: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  reason?: string;
}
