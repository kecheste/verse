import { Body, Controller, Get, Param, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { LyricsService } from '../services/lyrics.service';
import { UpdateLyricDto } from '../dto/lyric.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Lyrics')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('songs/:songId/lyrics')
export class LyricsController {
  constructor(private readonly lyricsService: LyricsService) {}

  @Get()
  @ApiOperation({ summary: 'Get lyrics for a song' })
  async getLyrics(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
  ) {
    return this.lyricsService.getLyricsBySong(workspaceId, songId);
  }

  @Put()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Update lyrics rich text and sections' })
  async updateLyrics(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateLyricDto,
  ) {
    return this.lyricsService.updateLyrics(workspaceId, songId, userId, dto);
  }
}
