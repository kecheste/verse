import { Module } from '@nestjs/common';
import { YjsService } from './services/yjs.service';
import { YjsGateway } from './gateways/yjs.gateway';
import { OfflineSyncController } from './controllers/offline-sync.controller';
import { LyricsModule } from '../modules/lyrics/lyrics.module';

@Module({
  imports: [LyricsModule],
  controllers: [OfflineSyncController],
  providers: [YjsService, YjsGateway],
  exports: [YjsService],
})
export class YjsModule {}
