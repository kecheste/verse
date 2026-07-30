import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { CommentDocument } from '../schemas/comment.schema';
import { CommentsRepository } from '../repositories/comments.repository';
import { CreateCommentDto, UpdateCommentDto } from '../dto/comment.dto';

@Injectable()
export class CommentsService extends BaseService<CommentDocument> {
  constructor(private readonly commentsRepo: CommentsRepository) {
    super(commentsRepo);
  }

  async createComment(workspaceId: string, userId: string, dto: CreateCommentDto) {
    return this.commentsRepo.create({
      songId: dto.songId as any,
      workspaceId: workspaceId as any,
      userId: userId as any,
      content: dto.content,
      sectionId: dto.sectionId,
      lineIndex: dto.lineIndex,
      parentId: dto.parentId ? (dto.parentId as any) : undefined,
    });
  }

  async getSongComments(workspaceId: string, songId: string) {
    return this.commentsRepo.findBySongId(songId);
  }

  async updateComment(workspaceId: string, commentId: string, userId: string, dto: UpdateCommentDto) {
    const comment = await this.commentsRepo.findById(commentId);
    if (!comment || comment.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Comment not found in workspace');
    }

    if (comment.userId.toString() !== userId) {
      throw new ForbiddenException('You can only edit your own comments');
    }

    return this.commentsRepo.updateById(commentId, { content: dto.content });
  }

  async resolveComment(workspaceId: string, commentId: string, userId: string) {
    const comment = await this.commentsRepo.findById(commentId);
    if (!comment || comment.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Comment not found in workspace');
    }

    return this.commentsRepo.updateById(commentId, {
      isResolved: true,
      resolvedBy: userId as any,
    });
  }

  async deleteComment(workspaceId: string, commentId: string, userId: string) {
    const comment = await this.commentsRepo.findById(commentId);
    if (!comment || comment.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Comment not found in workspace');
    }

    return this.commentsRepo.deleteById(commentId);
  }
}
