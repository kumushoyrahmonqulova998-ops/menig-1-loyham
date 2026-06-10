import { Module } from '@nestjs/common'
import { BullModule } from '@nestjs/bullmq'
import { EventEmitterModule } from '@nestjs/event-emitter'
import { AnalysisService } from './analysis.service'
import { OpenAIService } from './openai.service'
import { VectorStoreService } from './vector-store.service'
import { PrismaService } from '../../shared/prisma/prisma.service'
import { RedisService } from '../../shared/redis/redis.service'

@Module({
  imports: [
    BullModule.registerQueue({ name: 'analysis' }),
    EventEmitterModule.forRoot(),
  ],
  providers: [
    AnalysisService,
    OpenAIService,
    VectorStoreService,
    PrismaService,
    RedisService,
  ],
  exports: [AnalysisService],
})
export class AnalysisModule {}
