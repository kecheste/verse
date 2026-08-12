import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { AnalysisResultRepository } from '../persistence/repositories/analysis-result.repository';
import { AnalysisStatus } from '../persistence/schemas/analysis-result.schema';
import { EnglishSyllableAnalyzer } from '../analyzers/english-syllable.analyzer';

@Processor('song-analysis')
export class SongAnalysisWorker extends WorkerHost {
  private readonly logger = new Logger(SongAnalysisWorker.name);

  constructor(
    private readonly analysisResultRepository: AnalysisResultRepository,
    private readonly syllableAnalyzer: EnglishSyllableAnalyzer,
  ) {
    super();
  }

  async process(job: Job<any, any, string>): Promise<any> {
    const { analysisId, songId, analyzer } = job.data;
    
    this.logger.log(`Processing analysis ${analysisId} for song ${songId} using ${analyzer}`);
    
    await this.analysisResultRepository.updateStatus(analysisId, AnalysisStatus.PROCESSING);

    try {
      let data: any = null;

      if (analyzer === 'syllable') {
        // Fetch lyrics from lyrics module ideally. Here we mock input for now.
        const mockLyrics = "This is a test lyric\nRunning through the pipeline";
        data = await this.syllableAnalyzer.analyze(mockLyrics);
      } else {
        throw new Error(`Unknown analyzer: ${analyzer}`);
      }

      await this.analysisResultRepository.updateStatus(analysisId, AnalysisStatus.COMPLETED, data);
      this.logger.log(`Completed analysis ${analysisId}`);
    } catch (error) {
      this.logger.error(`Failed analysis ${analysisId}:`, error);
      await this.analysisResultRepository.updateStatus(
        analysisId, 
        AnalysisStatus.FAILED, 
        null, 
        error instanceof Error ? error.message : 'Unknown error'
      );
      throw error;
    }
  }
}
