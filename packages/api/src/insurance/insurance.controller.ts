import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { InsuranceService } from './insurance.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('insurance')
@Controller('insurance')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InsuranceController {
  constructor(private readonly insuranceService: InsuranceService) {}

  @Post()
  @ApiOperation({ summary: 'Create insurance' })
  async create(@Body() data: any) {
    return this.insuranceService.create(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all insurance plans' })
  async findAll(): Promise<any> {
    return this.insuranceService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get insurance by ID' })
  async findOne(@Param('id') id: string) {
    return this.insuranceService.findOne(id);
  }
}
