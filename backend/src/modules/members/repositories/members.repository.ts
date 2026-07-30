import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Member, MemberDocument } from '../schemas/member.schema';

@Injectable()
export class MembersRepository extends BaseRepository<MemberDocument> {
  constructor(
    @InjectModel(Member.name)
    memberModel: Model<MemberDocument>,
  ) {
    super(memberModel);
  }

  async findMember(workspaceId: string, userId: string): Promise<MemberDocument | null> {
    return this.model
      .findOne({
        workspaceId: new Types.ObjectId(workspaceId),
        userId: new Types.ObjectId(userId),
      })
      .exec();
  }

  async findWorkspaceMembers(workspaceId: string): Promise<MemberDocument[]> {
    return this.model
      .find({ workspaceId: new Types.ObjectId(workspaceId) })
      .populate('userId', 'email firstName lastName avatarUrl')
      .exec();
  }

  async findUserWorkspaces(userId: string): Promise<MemberDocument[]> {
    return this.model
      .find({ userId: new Types.ObjectId(userId), status: 'active' })
      .populate('workspaceId')
      .exec();
  }
}
