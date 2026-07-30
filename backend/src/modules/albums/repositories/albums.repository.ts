import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Album, AlbumDocument } from '../schemas/album.schema';

@Injectable()
export class AlbumsRepository extends BaseRepository<AlbumDocument> {
  constructor(
    @InjectModel(Album.name)
    albumModel: Model<AlbumDocument>,
  ) {
    super(albumModel);
  }

  async findByWorkspace(workspaceId: string): Promise<AlbumDocument[]> {
    return this.model
      .find({ workspaceId: new Types.ObjectId(workspaceId) })
      .populate('trackOrder')
      .exec();
  }
}
