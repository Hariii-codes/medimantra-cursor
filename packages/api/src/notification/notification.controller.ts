import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: 'Get user notifications' })
  async findAll(@Request() req) {
    return this.notificationService.findAll(req.user.id);
  }

  @Post()
  @ApiOperation({ summary: 'Create notification' })
  async create(@Body() data: { title: string; message: string; type: string }, @Request() req) {
    return this.notificationService.create(req.user.id, data.title, data.message, data.type);
  }
}
