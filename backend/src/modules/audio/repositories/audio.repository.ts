import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { AudioFile, AudioDocument } from '../schemas/audio.schema';

@Injectable()
export class AudioRepository extends BaseRepository<AudioDocument> {
  constructor(
    @InjectModel(AudioFile.name)
    audioModel: Model<AudioDocument>,
  ) {
    super(audioModel);
  }

  async findBySongId(songId: string): Promise<AudioDocument[]> {
    return this.model
      .find({ songId: new Types.ObjectId(songId) })
      .populate('uploadedBy', 'email firstName lastName avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByWorkspace(workspaceId: string): Promise<AudioDocument[]> {
    return this.model
      .find({ workspaceId: new Types.ObjectId(workspaceId) })
      .populate('uploadedBy', 'email firstName lastName avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }
}
