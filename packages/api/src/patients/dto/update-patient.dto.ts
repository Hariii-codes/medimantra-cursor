import { IsDateString, IsEnum, IsObject, IsOptional, IsString, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '@prisma/client';

export class UpdatePatientDto {
  @ApiProperty({ example: '1990-01-01', required: false })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE, required: false })
  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  address?: any;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsObject()
  emergencyContact?: any;

  @ApiProperty({ example: 'insurance-1', required: false })
  @IsOptional()
  @IsString()
  insuranceId?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
