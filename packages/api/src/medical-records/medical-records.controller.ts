import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MedicalRecordsService } from './medical-records.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('medical-records')
@Controller('medical-records')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Create medical record' })
  async create(@Body() data: any) {
    return this.medicalRecordsService.create(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all medical records' })
  async findAll(): Promise<any> {
    return this.medicalRecordsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get medical record by ID' })
  async findOne(@Param('id') id: string) {
    return this.medicalRecordsService.findOne(id);
  }
}
