import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Song, SongDocument } from '../schemas/song.schema';
import { QuerySongsDto } from '../dto/song.dto';

@Injectable()
export class SongsRepository extends BaseRepository<SongDocument> {
  constructor(
    @InjectModel(Song.name)
    songModel: Model<SongDocument>,
  ) {
    super(songModel);
  }

  async findWorkspaceSongs(workspaceId: string, query: QuerySongsDto) {
    const filter: FilterQuery<SongDocument> = {
      workspaceId: new Types.ObjectId(workspaceId),
      isArchived: false,
    };

    if (query.status) {
      filter.status = query.status;
    }

    if (query.albumId) {
      filter.albumId = new Types.ObjectId(query.albumId);
    }

    if (query.genre) {
      filter.genre = query.genre;
    }

    if (query.search) {
      filter.$text = { $search: query.search };
    }

    return this.findPaginated(filter, query);
  }
}
