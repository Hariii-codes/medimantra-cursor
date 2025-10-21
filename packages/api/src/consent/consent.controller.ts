import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ConsentService } from './consent.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('consent')
@Controller('consent')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ConsentController {
  constructor(private readonly consentService: ConsentService) {}

  @Post()
  @ApiOperation({ summary: 'Create consent' })
  async create(@Body() data: any) {
    return this.consentService.create(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all consents' })
  async findAll() {
    return this.consentService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get consent by ID' })
  async findOne(@Param('id') id: string) {
    return this.consentService.findOne(id);
  }
}
