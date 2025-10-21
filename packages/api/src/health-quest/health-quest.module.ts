import { Module } from '@nestjs/common';
import { HealthQuestService } from './health-quest.service';
import { HealthQuestController } from './health-quest.controller';

@Module({
  providers: [HealthQuestService],
  controllers: [HealthQuestController],
  exports: [HealthQuestService],
})
export class HealthQuestModule {}
