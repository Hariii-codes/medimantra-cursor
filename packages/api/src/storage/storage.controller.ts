import { Controller, Post, Delete, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { StorageService } from './storage.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('storage')
@Controller('storage')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload file' })
  async uploadFile(@Body() data: { file: any; patientId: string }) {
    return this.storageService.uploadFile(data.file, data.patientId);
  }

  @Delete('file')
  @ApiOperation({ summary: 'Delete file' })
  async deleteFile(@Body() data: { key: string }) {
    return this.storageService.deleteFile(data.key);
  }
}
