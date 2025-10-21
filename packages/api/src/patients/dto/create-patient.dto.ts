import { IsDateString, IsEnum, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Gender } from '@prisma/client';

export class CreatePatientDto {
  @ApiProperty({ example: '1990-01-01' })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({ enum: Gender, example: Gender.MALE })
  @IsEnum(Gender)
  gender: Gender;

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
}
