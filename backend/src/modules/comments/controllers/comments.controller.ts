import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { CommentsService } from '../services/comments.service';
import { CreateCommentDto, UpdateCommentDto } from '../dto/comment.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Comments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor, Role.Viewer)
  @ApiOperation({ summary: 'Add a comment or inline lyric annotation' })
  async createComment(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.createComment(workspaceId, userId, dto);
  }

  @Get('song/:songId')
  @ApiOperation({ summary: 'Get comments for a song' })
  async getSongComments(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
  ) {
    return this.commentsService.getSongComments(workspaceId, songId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Edit comment content' })
  async updateComment(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @CurrentUser('id') userId: string,
    @Body() dto: UpdateCommentDto,
  ) {
    return this.commentsService.updateComment(workspaceId, id, userId, dto);
  }

  @Patch(':id/resolve')
  @ApiOperation({ summary: 'Resolve a comment thread' })
  async resolveComment(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.commentsService.resolveComment(workspaceId, id, userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a comment' })
  async deleteComment(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.commentsService.deleteComment(workspaceId, id, userId);
  }
}
