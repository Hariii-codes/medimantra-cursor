import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PatientsService } from './patients.service';
import { CreatePatientDto } from './dto/create-patient.dto';
import { UpdatePatientDto } from './dto/update-patient.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('patients')
@Controller('patients')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PatientsController {
  constructor(private readonly patientsService: PatientsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new patient profile' })
  @ApiResponse({ status: 201, description: 'Patient created successfully' })
  async create(@Body() createPatientDto: CreatePatientDto, @Request() req) {
    return this.patientsService.create(createPatientDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all patients (admin/doctor only)' })
  @ApiResponse({ status: 200, description: 'Patients retrieved successfully' })
  async findAll(@Request() req) {
    return this.patientsService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get patient by ID' })
  @ApiResponse({ status: 200, description: 'Patient retrieved successfully' })
  async findOne(@Param('id') id: string, @Request() req) {
    return this.patientsService.findOne(id, req.user.id, req.user.role);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update patient profile' })
  @ApiResponse({ status: 200, description: 'Patient updated successfully' })
  async update(@Param('id') id: string, @Body() updatePatientDto: UpdatePatientDto, @Request() req) {
    return this.patientsService.update(id, updatePatientDto, req.user.id, req.user.role);
  }

  @Get(':id/summary')
  @ApiOperation({ summary: 'Get patient medical summary' })
  @ApiResponse({ status: 200, description: 'Medical summary retrieved successfully' })
  async getMedicalSummary(@Param('id') id: string, @Request() req) {
    return this.patientsService.getMedicalSummary(id, req.user.id, req.user.role);
  }

  @Get(':id/fhir-bundle')
  @ApiOperation({ summary: 'Get patient FHIR bundle' })
  @ApiResponse({ status: 200, description: 'FHIR bundle retrieved successfully' })
  async getFhirBundle(@Param('id') id: string, @Request() req) {
    return this.patientsService.getFhirBundle(id, req.user.id, req.user.role);
  }
}
