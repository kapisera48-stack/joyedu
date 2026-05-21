import { IsString, IsOptional, IsInt, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateSessionDto {
  @ApiProperty()
  @IsString()
  title: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  courseId?: string;

  @ApiProperty({ required: false, default: 50 })
  @IsInt()
  @Min(2)
  @Max(200)
  @IsOptional()
  maxParticipants?: number;
}
