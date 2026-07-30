import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import crypto from 'node:crypto';
import { BaseService } from '../../../common/services/base.service';
import { InvitationDocument } from '../schemas/invitation.schema';
import { InvitationsRepository } from '../repositories/invitations.repository';
import { MembersService } from '../../members/services/members.service';
import { CreateInvitationDto } from '../dto/invitation.dto';

@Injectable()
export class InvitationsService extends BaseService<InvitationDocument> {
  constructor(
    private readonly invitationsRepo: InvitationsRepository,
    private readonly membersService: MembersService,
  ) {
    super(invitationsRepo);
  }

  async createInvitation(workspaceId: string, invitedById: string, dto: CreateInvitationDto) {
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    return this.invitationsRepo.create({
      workspaceId: workspaceId as any,
      email: dto.email.toLowerCase(),
      role: dto.role,
      token,
      expiresAt,
      invitedBy: invitedById as any,
      status: 'pending',
    });
  }

  async acceptInvitation(token: string, userId: string) {
    const invitation = await this.invitationsRepo.findByToken(token);
    if (!invitation || invitation.status !== 'pending') {
      throw new NotFoundException('Invalid or expired invitation link');
    }

    if (invitation.expiresAt < new Date()) {
      await this.invitationsRepo.updateById(invitation._id.toString(), { status: 'expired' });
      throw new BadRequestException('Invitation has expired');
    }

    await this.membersService.addMember(
      invitation.workspaceId.toString(),
      { userId, role: invitation.role },
      invitation.invitedBy.toString(),
    );

    await this.invitationsRepo.updateById(invitation._id.toString(), { status: 'accepted' });
    return { success: true, workspaceId: invitation.workspaceId };
  }
}
