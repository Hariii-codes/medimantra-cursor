import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { HealthQuestService } from './health-quest.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('health-quest')
@Controller('health-quest')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HealthQuestController {
  constructor(private readonly healthQuestService: HealthQuestService) {}

  @Post()
  @ApiOperation({ summary: 'Create health quest' })
  async create(@Body() data: any) {
    return this.healthQuestService.create(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all health quests' })
  async findAll() {
    return this.healthQuestService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get health quest by ID' })
  async findOne(@Param('id') id: string) {
    return this.healthQuestService.findOne(id);
  }
}
