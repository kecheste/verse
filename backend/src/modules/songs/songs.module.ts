import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Song, SongSchema } from './schemas/song.schema';
import { SongsRepository } from './repositories/songs.repository';
import { SongsService } from './services/songs.service';
import { SongsController } from './controllers/songs.controller';
import { LyricsModule } from '../lyrics/lyrics.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Song.name, schema: SongSchema }]),
    LyricsModule,
  ],
  controllers: [SongsController],
  providers: [SongsRepository, SongsService],
  exports: [SongsService, SongsRepository],
})
export class SongsModule {}
