import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { AudioService } from '../services/audio.service';
import { CreateAudioDto } from '../dto/audio.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Audio')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('audio')
export class AudioController {
  constructor(private readonly audioService: AudioService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Save audio file metadata after upload' })
  async createAudio(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateAudioDto,
  ) {
    return this.audioService.saveAudioMetadata(workspaceId, userId, dto);
  }

  @Get('song/:songId')
  @ApiOperation({ summary: 'List all audio ideas/memos attached to a song' })
  async getSongAudioFiles(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
  ) {
    return this.audioService.getSongAudioFiles(workspaceId, songId);
  }

  @Get()
  @ApiOperation({ summary: 'List all audio files in current workspace' })
  async getWorkspaceAudioFiles(@CurrentWorkspace() workspaceId: string) {
    return this.audioService.getWorkspaceAudioFiles(workspaceId);
  }

  @Delete(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Delete an audio file and its MinIO object' })
  async deleteAudioFile(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.audioService.deleteAudioFile(workspaceId, id);
  }
}
