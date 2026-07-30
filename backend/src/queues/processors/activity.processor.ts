import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('activity')
export class ActivityProcessor extends WorkerHost {
  private readonly logger = new Logger(ActivityProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`Processing activity log job ${job.id}`);
    return { logged: true };
  }
}
