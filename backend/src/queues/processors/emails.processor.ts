import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';

@Processor('emails')
export class EmailsProcessor extends WorkerHost {
  private readonly logger = new Logger(EmailsProcessor.name);

  async process(job: Job<any, any, string>): Promise<any> {
    this.logger.log(`Processing email job ${job.id} of type ${job.name}`);
    const { to, subject, body } = job.data;
    // Email sending logic (nodemailer / Mailpit mock)
    return { sent: true, recipient: to, timestamp: new Date().toISOString() };
  }
}
