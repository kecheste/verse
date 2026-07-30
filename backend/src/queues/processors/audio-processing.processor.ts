import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('audio-processing')
export class AudioProcessingProcessor extends WorkerHost {
  private readonly logger = new Logger(AudioProcessingProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(
      `Processing audio processing job ${job.id} for object ${job.data.objectName}`,
    );
    return { processed: true, waveform: [0.1, 0.4, 0.8, 0.5, 0.2] };
  }
}
