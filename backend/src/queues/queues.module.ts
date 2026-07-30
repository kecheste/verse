import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { ConfigService } from '@nestjs/config';
import { EmailsProcessor } from './processors/emails.processor';
import { NotificationsProcessor } from './processors/notifications.processor';
import { AudioProcessingProcessor } from './processors/audio-processing.processor';
import { ActivityProcessor } from './processors/activity.processor';

const QUEUE_NAMES = [
  'emails',
  'notifications',
  'activity',
  'search-index',
  'audio-processing',
  'cleanup',
  'exports',
  'thumbnail-generation',
  'webhooks',
];

@Module({
  imports: [
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const redisUrl = configService.get<string>('database.redisUrl') ?? 'redis://localhost:6379';
        const url = new URL(redisUrl);
        return {
          connection: {
            host: url.hostname || 'localhost',
            port: Number(url.port) || 6379,
          },
        };
      },
    }),
    ...QUEUE_NAMES.map((name) => BullModule.registerQueue({ name })),
  ],
  providers: [
    EmailsProcessor,
    NotificationsProcessor,
    AudioProcessingProcessor,
    ActivityProcessor,
  ],
  exports: [BullModule],
})
export class QueuesModule {}
