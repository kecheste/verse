import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { AlbumsService } from '../services/albums.service';
import { CreateAlbumDto, UpdateAlbumDto, ReorderTracksDto } from '../dto/album.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Albums')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('albums')
export class AlbumsController {
  constructor(private readonly albumsService: AlbumsService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Create a new album in workspace' })
  async createAlbum(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateAlbumDto,
  ) {
    return this.albumsService.createAlbum(workspaceId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all albums in workspace' })
  async getAlbums(@CurrentWorkspace() workspaceId: string) {
    return this.albumsService.getWorkspaceAlbums(workspaceId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get album details by ID' })
  async getAlbumById(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.albumsService.findById(id);
  }

  @Patch(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Update album metadata' })
  async updateAlbum(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body() dto: UpdateAlbumDto,
  ) {
    return this.albumsService.updateAlbum(workspaceId, id, dto);
  }

  @Patch(':id/reorder')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Reorder tracks in album' })
  async reorderTracks(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body() dto: ReorderTracksDto,
  ) {
    return this.albumsService.reorderTracks(workspaceId, id, dto);
  }

  @Delete(':id')
  @Roles(Role.Owner, Role.Admin)
  @ApiOperation({ summary: 'Delete an album' })
  async deleteAlbum(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.albumsService.deleteAlbum(workspaceId, id);
  }
}
