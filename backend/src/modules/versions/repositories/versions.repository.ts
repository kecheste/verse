import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Version, VersionDocument } from '../schemas/version.schema';

@Injectable()
export class VersionsRepository extends BaseRepository<VersionDocument> {
  constructor(
    @InjectModel(Version.name)
    versionModel: Model<VersionDocument>,
  ) {
    super(versionModel);
  }

  async getLatestVersionNumber(songId: string): Promise<number> {
    const latest = await this.model
      .findOne({ songId: new Types.ObjectId(songId) })
      .sort({ versionNumber: -1 })
      .exec();
    return latest ? latest.versionNumber : 0;
  }

  async findBySongId(songId: string): Promise<VersionDocument[]> {
    return this.model
      .find({ songId: new Types.ObjectId(songId) })
      .populate('createdBy', 'email firstName lastName avatarUrl')
      .sort({ versionNumber: -1 })
      .exec();
  }
}
