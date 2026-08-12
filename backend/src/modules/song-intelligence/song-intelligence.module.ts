import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BullModule } from '@nestjs/bullmq';
import { AnalysisResult, AnalysisResultSchema } from './infrastructure/persistence/schemas/analysis-result.schema';
import { AnalysisResultRepository } from './infrastructure/persistence/repositories/analysis-result.repository';
import { EnglishSyllableAnalyzer } from './infrastructure/analyzers/english-syllable.analyzer';
import { SongIntelligenceService } from './application/services/song-intelligence.service';
import { SongIntelligenceController } from './http/controllers/song-intelligence.controller';
import { SongAnalysisWorker } from './infrastructure/ai/song-analysis.worker';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AnalysisResult.name, schema: AnalysisResultSchema }]),
    BullModule.registerQueue({
      name: 'song-analysis',
    }),
  ],
  controllers: [SongIntelligenceController],
  providers: [
    AnalysisResultRepository,
    EnglishSyllableAnalyzer,
    SongIntelligenceService,
    SongAnalysisWorker,
  ],
  exports: [SongIntelligenceService],
})
export class SongIntelligenceModule {}
