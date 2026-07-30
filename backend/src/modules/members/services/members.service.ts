import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { MemberDocument } from '../schemas/member.schema';
import { MembersRepository } from '../repositories/members.repository';
import { AddMemberDto, UpdateMemberRoleDto } from '../dto/member.dto';

@Injectable()
export class MembersService extends BaseService<MemberDocument> {
  constructor(private readonly membersRepo: MembersRepository) {
    super(membersRepo);
  }

  async addMember(workspaceId: string, dto: AddMemberDto, invitedById: string) {
    const existing = await this.membersRepo.findMember(workspaceId, dto.userId);
    if (existing) {
      throw new ConflictException('User is already a member of this workspace');
    }

    return this.membersRepo.create({
      workspaceId: workspaceId as any,
      userId: dto.userId as any,
      role: dto.role,
      invitedBy: invitedById as any,
      status: 'active',
    });
  }

  async getWorkspaceMembers(workspaceId: string) {
    return this.membersRepo.findWorkspaceMembers(workspaceId);
  }

  async updateMemberRole(workspaceId: string, memberId: string, dto: UpdateMemberRoleDto) {
    const member = await this.membersRepo.findById(memberId);
    if (!member || member.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Workspace member not found');
    }

    return this.membersRepo.updateById(memberId, { role: dto.role });
  }

  async removeMember(workspaceId: string, memberId: string) {
    const member = await this.membersRepo.findById(memberId);
    if (!member || member.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Workspace member not found');
    }

    return this.membersRepo.deleteById(memberId);
  }

  async getUserWorkspaces(userId: string) {
    return this.membersRepo.findUserWorkspaces(userId);
  }
}
