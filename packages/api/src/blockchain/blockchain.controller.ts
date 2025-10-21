import { Controller, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { BlockchainService } from './blockchain.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('blockchain')
@Controller('blockchain')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class BlockchainController {
  constructor(private readonly blockchainService: BlockchainService) {}

  @Post('anchor-consent')
  @ApiOperation({ summary: 'Anchor consent to blockchain' })
  async anchorConsent(@Body() data: { consentId: string; hash: string }) {
    return this.blockchainService.anchorConsent(data.consentId, data.hash);
  }

  @Post('anchor-achievement')
  @ApiOperation({ summary: 'Anchor achievement to blockchain' })
  async anchorAchievement(@Body() data: { achievementId: string; hash: string }) {
    return this.blockchainService.anchorAchievement(data.achievementId, data.hash);
  }
}
