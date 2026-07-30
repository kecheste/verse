import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { WorkspaceDocument } from '../schemas/workspace.schema';
import { WorkspacesRepository } from '../repositories/workspaces.repository';
import { MembersRepository } from '../../members/repositories/members.repository';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from '../dto/workspace.dto';
import { Role } from '../../../common/enums/role.enum';

@Injectable()
export class WorkspacesService extends BaseService<WorkspaceDocument> {
  constructor(
    private readonly workspacesRepo: WorkspacesRepository,
    private readonly membersRepo: MembersRepository,
  ) {
    super(workspacesRepo);
  }

  async createWorkspace(userId: string, dto: CreateWorkspaceDto): Promise<WorkspaceDocument> {
    const slug = dto.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') + '-' + Math.random().toString(36).substring(2, 7);

    const workspace = await this.workspacesRepo.create({
      name: dto.name,
      slug,
      ownerId: userId as any,
      description: dto.description,
      avatarUrl: dto.avatarUrl,
      isPersonal: false,
    });

    // Auto-add creator as Owner in Members collection
    await this.membersRepo.create({
      workspaceId: workspace._id,
      userId: userId as any,
      role: Role.Owner,
      status: 'active',
    });

    return workspace;
  }

  async getUserWorkspaces(userId: string) {
    const memberships = await this.membersRepo.findUserWorkspaces(userId);
    return memberships.map((m) => ({
      workspace: m.workspaceId,
      role: m.role,
    }));
  }

  async updateWorkspace(workspaceId: string, dto: UpdateWorkspaceDto) {
    const workspace = await this.workspacesRepo.findById(workspaceId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return this.workspacesRepo.updateById(workspaceId, dto);
  }

  async deleteWorkspace(workspaceId: string) {
    const workspace = await this.workspacesRepo.findById(workspaceId);
    if (!workspace) {
      throw new NotFoundException('Workspace not found');
    }

    return this.workspacesRepo.deleteById(workspaceId);
  }
}
