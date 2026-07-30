import { Body, Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { VersionsService } from '../services/versions.service';
import { CreateVersionDto } from '../dto/version.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Versions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('versions')
export class VersionsController {
  constructor(private readonly versionsService: VersionsService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Create a manual version snapshot of song & lyrics' })
  async createSnapshot(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateVersionDto,
  ) {
    return this.versionsService.createSnapshot(workspaceId, userId, dto);
  }

  @Get('song/:songId')
  @ApiOperation({ summary: 'List all version snapshots for a song' })
  async getSongVersions(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
  ) {
    return this.versionsService.getSongVersions(workspaceId, songId);
  }

  @Post(':id/restore')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Restore song & lyrics state to a previous version snapshot' })
  async restoreVersion(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) versionId: string,
    @Query('songId') songId: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.versionsService.restoreVersion(workspaceId, songId, versionId, userId);
  }
}
