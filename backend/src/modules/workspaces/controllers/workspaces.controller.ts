import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Role } from '../../../common/enums/role.enum';
import { WorkspacesService } from '../services/workspaces.service';
import { CreateWorkspaceDto, UpdateWorkspaceDto } from '../dto/workspace.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Workspaces')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('workspaces')
export class WorkspacesController {
  constructor(private readonly workspacesService: WorkspacesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new workspace' })
  async createWorkspace(
    @CurrentUser('id') userId: string,
    @Body() dto: CreateWorkspaceDto,
  ) {
    return this.workspacesService.createWorkspace(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all workspaces for the authenticated user' })
  async getUserWorkspaces(@CurrentUser('id') userId: string) {
    return this.workspacesService.getUserWorkspaces(userId);
  }

  @Get(':id')
  @UseGuards(WorkspaceGuard)
  @ApiOperation({ summary: 'Get workspace details by ID' })
  async getWorkspaceById(@Param('id', ObjectIdPipe) id: string) {
    return this.workspacesService.findById(id);
  }

  @Patch(':id')
  @UseGuards(WorkspaceGuard, RolesGuard)
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Update workspace settings' })
  async updateWorkspace(
    @Param('id', ObjectIdPipe) id: string,
    @Body() dto: UpdateWorkspaceDto,
  ) {
    return this.workspacesService.updateWorkspace(id, dto);
  }

  @Delete(':id')
  @UseGuards(WorkspaceGuard, RolesGuard)
  @Roles(Role.Owner)
  @ApiOperation({ summary: 'Delete a workspace (Owner only)' })
  async deleteWorkspace(@Param('id', ObjectIdPipe) id: string) {
    return this.workspacesService.deleteWorkspace(id);
  }
}
