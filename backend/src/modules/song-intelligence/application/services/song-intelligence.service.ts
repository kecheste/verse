import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { Types } from 'mongoose';
import { AnalysisResultRepository } from '../../infrastructure/persistence/repositories/analysis-result.repository';
import { AnalysisStatus } from '../../infrastructure/persistence/schemas/analysis-result.schema';
import { QueryAnalysisDto } from '../../http/dto/query-analysis.dto';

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

  async getAnalysisResults(songId: string, query?: QueryAnalysisDto): Promise<any[]> {
    return this.analysisResultRepository.findBySongId(songId, query, false); // Exclude large payload
  }

  async getAnalysisResultById(analysisId: string): Promise<any> {
    const result = await this.analysisResultRepository.findById(analysisId);
    if (!result) {
      throw new NotFoundException('Analysis result not found');
    }
    return result;
  }

  async getInsights(songId: string, query?: QueryAnalysisDto): Promise<any[]> {
    // Insights typically aggregate data from multiple completed analysis results
    // For now, we will return the formatted data from completed analyses filtered by query
    const results = await this.analysisResultRepository.findBySongId(songId, {
      ...query,
      status: AnalysisStatus.COMPLETED
    } as any, true); // Include data payload

    return results.map(r => ({
      analysisId: r._id,
      analyzer: r.analyzer,
      versionId: r.versionId,
      insights: r.data, // This is the payload populated by the worker
    }));
  }
}
