import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AudioFile, AudioSchema } from './schemas/audio.schema';
import { AudioRepository } from './repositories/audio.repository';
import { AudioService } from './services/audio.service';
import { AudioController } from './controllers/audio.controller';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AudioFile.name, schema: AudioSchema }]),
    StorageModule,
  ],
  controllers: [AudioController],
  providers: [AudioRepository, AudioService],
  exports: [AudioService, AudioRepository],
})
export class AudioModule {}
