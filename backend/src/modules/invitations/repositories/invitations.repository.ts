import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Invitation, InvitationDocument } from '../schemas/invitation.schema';

@Injectable()
export class InvitationsRepository extends BaseRepository<InvitationDocument> {
  constructor(
    @InjectModel(Invitation.name)
    invitationModel: Model<InvitationDocument>,
  ) {
    super(invitationModel);
  }

  async findByToken(token: string): Promise<InvitationDocument | null> {
    return this.model.findOne({ token }).exec();
  }
}
