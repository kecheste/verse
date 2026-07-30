import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Lyric, LyricSchema } from './schemas/lyric.schema';
import { LyricsRepository } from './repositories/lyrics.repository';
import { LyricsService } from './services/lyrics.service';
import { LyricsController } from './controllers/lyrics.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Lyric.name, schema: LyricSchema }]),
  ],
  controllers: [LyricsController],
  providers: [LyricsRepository, LyricsService],
  exports: [LyricsService, LyricsRepository],
})
export class LyricsModule {}
