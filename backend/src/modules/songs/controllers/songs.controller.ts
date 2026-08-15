import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { SongsService } from '../services/songs.service';
import { CreateSongDto, UpdateSongDto, QuerySongsDto } from '../dto/song.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Songs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('songs')
export class SongsController {
  constructor(private readonly songsService: SongsService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Create a new song in workspace' })
  async createSong(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateSongDto,
  ) {
    return this.songsService.createSong(workspaceId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'Get paginated songs in workspace' })
  async getSongs(
    @CurrentWorkspace() workspaceId: string,
    @Query() query: QuerySongsDto,
  ) {
    return this.songsService.getWorkspaceSongs(workspaceId, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get song details by ID' })
  async getSongById(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.songsService.findById(id);
  }

  @Patch(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Update song metadata' })
  async updateSong(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body() dto: UpdateSongDto,
  ) {
    return this.songsService.updateSong(workspaceId, id, dto);
  }

  @Put(':id/document')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Update the full MusicalDocument state' })
  async updateDocument(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body() document: any,
  ) {
    return this.songsService.updateDocument(workspaceId, id, document);
  }

  @Delete(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Soft delete a song' })
  async deleteSong(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.songsService.deleteSong(workspaceId, id);
  }
}
