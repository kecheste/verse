import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Album, AlbumSchema } from './schemas/album.schema';
import { AlbumsRepository } from './repositories/albums.repository';
import { AlbumsService } from './services/albums.service';
import { AlbumsController } from './controllers/albums.controller';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Album.name, schema: AlbumSchema }]),
  ],
  controllers: [AlbumsController],
  providers: [AlbumsRepository, AlbumsService],
  exports: [AlbumsService, AlbumsRepository],
})
export class AlbumsModule {}
