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

  async findById(id: string): Promise<any> {
    const workspace = await this.workspacesRepo.findById(id);
    if (!workspace) return null;

    const members = await this.membersRepo.findWorkspaceMembers(workspace._id.toString());
    return {
      id: workspace._id.toString(),
      name: workspace.name,
      description: workspace.description || '',
      avatarUrl: workspace.avatarUrl,
      ownerId: workspace.ownerId.toString(),
      memberIds: members.map((mem: any) => mem.userId._id ? mem.userId._id.toString() : mem.userId.toString()),
      songCount: 0,
      isPersonal: workspace.isPersonal || false,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    };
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

    return {
      id: workspace._id.toString(),
      name: workspace.name,
      description: workspace.description || '',
      avatarUrl: workspace.avatarUrl,
      ownerId: workspace.ownerId.toString(),
      memberIds: [userId],
      songCount: 0,
      isPersonal: workspace.isPersonal || false,
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt,
    } as any;
  }

  async getUserWorkspaces(userId: string) {
    const memberships = await this.membersRepo.findUserWorkspaces(userId);
    
    const items = await Promise.all(
      memberships.map(async (m) => {
        const workspace = m.workspaceId as any;
        const members = await this.membersRepo.findWorkspaceMembers(workspace._id.toString());
        
        return {
          id: workspace._id.toString(),
          name: workspace.name,
          description: workspace.description || '',
          avatarUrl: workspace.avatarUrl,
          ownerId: workspace.ownerId.toString(),
          memberIds: members.map((mem: any) => mem.userId._id ? mem.userId._id.toString() : mem.userId.toString()),
          songCount: 0,
          isPersonal: workspace.isPersonal || false,
          createdAt: workspace.createdAt,
          updatedAt: workspace.updatedAt,
        };
      })
    );

    return {
      items,
      total: items.length,
      page: 1,
      limit: 100,
    };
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
