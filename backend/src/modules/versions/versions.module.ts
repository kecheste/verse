import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Version, VersionSchema } from './schemas/version.schema';
import { VersionsRepository } from './repositories/versions.repository';
import { VersionsService } from './services/versions.service';
import { VersionsController } from './controllers/versions.controller';
import { SongsModule } from '../songs/songs.module';
import { LyricsModule } from '../lyrics/lyrics.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Version.name, schema: VersionSchema }]),
    SongsModule,
    LyricsModule,
  ],
  controllers: [VersionsController],
  providers: [VersionsRepository, VersionsService],
  exports: [VersionsService, VersionsRepository],
})
export class VersionsModule {}
