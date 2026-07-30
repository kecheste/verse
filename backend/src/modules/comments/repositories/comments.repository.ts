import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Comment, CommentDocument } from '../schemas/comment.schema';

@Injectable()
export class CommentsRepository extends BaseRepository<CommentDocument> {
  constructor(
    @InjectModel(Comment.name)
    commentModel: Model<CommentDocument>,
  ) {
    super(commentModel);
  }

  async findBySongId(songId: string): Promise<CommentDocument[]> {
    return this.model
      .find({ songId: new Types.ObjectId(songId) })
      .populate('userId', 'email firstName lastName avatarUrl')
      .sort({ createdAt: 1 })
      .exec();
  }
}
