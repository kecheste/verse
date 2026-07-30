import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { MembersService } from '../services/members.service';
import { AddMemberDto, UpdateMemberRoleDto } from '../dto/member.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Members')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('members')
export class MembersController {
  constructor(private readonly membersService: MembersService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Add member to current workspace' })
  async addMember(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: AddMemberDto,
  ) {
    return this.membersService.addMember(workspaceId, dto, userId);
  }

  @Get()
  @ApiOperation({ summary: 'List current workspace members' })
  async getMembers(@CurrentWorkspace() workspaceId: string) {
    return this.membersService.getWorkspaceMembers(workspaceId);
  }

  @Patch(':id')
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Update workspace member role' })
  async updateRole(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) memberId: string,
    @Body() dto: UpdateMemberRoleDto,
  ) {
    return this.membersService.updateMemberRole(workspaceId, memberId, dto);
  }

  @Delete(':id')
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Remove member from workspace' })
  async removeMember(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) memberId: string,
  ) {
    return this.membersService.removeMember(workspaceId, memberId);
  }
}
