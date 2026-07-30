import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Lyric, LyricDocument } from '../schemas/lyric.schema';

@Injectable()
export class LyricsRepository extends BaseRepository<LyricDocument> {
  constructor(
    @InjectModel(Lyric.name)
    lyricModel: Model<LyricDocument>,
  ) {
    super(lyricModel);
  }

  async findBySongId(songId: string): Promise<LyricDocument | null> {
    return this.model.findOne({ songId: new Types.ObjectId(songId) }).exec();
  }

  async upsertBySongId(songId: string, workspaceId: string, update: Partial<Lyric>, userId?: string) {
    return this.model
      .findOneAndUpdate(
        { songId: new Types.ObjectId(songId) },
        {
          $set: {
            ...update,
            workspaceId: new Types.ObjectId(workspaceId),
            updatedBy: userId ? new Types.ObjectId(userId) : undefined,
          },
        },
        { new: true, upsert: true },
      )
      .exec();
  }
}
