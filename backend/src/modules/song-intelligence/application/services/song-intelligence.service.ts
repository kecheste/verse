import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Types } from 'mongoose';
import { AnalysisResultRepository } from '../../infrastructure/persistence/repositories/analysis-result.repository';
import { AnalysisStatus } from '../../infrastructure/persistence/schemas/analysis-result.schema';

@Injectable()
export class SongIntelligenceService {
  constructor(
    private readonly analysisResultRepository: AnalysisResultRepository,
    @InjectQueue('song-analysis') private readonly analysisQueue: Queue,
  ) {}

  async queueAnalysis(songId: string, versionId: string, analyzer: string): Promise<any> {
    const record = await this.analysisResultRepository.create({
      songId: new Types.ObjectId(songId),
      versionId,
      analyzer,
      analyzerVersion: '1.0.0', // In reality, fetch from analyzer metadata
      status: AnalysisStatus.QUEUED,
    });

    await this.analysisQueue.add('analyze-song', {
      analysisId: record._id.toString(),
      songId,
      versionId,
      analyzer,
    });

    return {
      analysisId: record._id.toString(),
      status: AnalysisStatus.QUEUED,
    };
  }

  async getAnalysisResults(songId: string): Promise<any[]> {
    return this.analysisResultRepository.findBySongId(songId);
  }
}
