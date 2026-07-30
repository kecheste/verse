import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { SongDocument } from '../schemas/song.schema';
import { SongsRepository } from '../repositories/songs.repository';
import { CreateSongDto, UpdateSongDto, QuerySongsDto } from '../dto/song.dto';

@Injectable()
export class SongsService extends BaseService<SongDocument> {
  constructor(private readonly songsRepo: SongsRepository) {
    super(songsRepo);
  }

  async createSong(workspaceId: string, userId: string, dto: CreateSongDto) {
    return this.songsRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      albumId: dto.albumId ? (dto.albumId as any) : undefined,
      createdBy: userId as any,
    });
  }

  async getWorkspaceSongs(workspaceId: string, query: QuerySongsDto) {
    return this.songsRepo.findWorkspaceSongs(workspaceId, query);
  }

  async updateSong(workspaceId: string, songId: string, dto: UpdateSongDto) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    return this.songsRepo.updateById(songId, {
      ...dto,
      albumId: dto.albumId ? (dto.albumId as any) : undefined,
    });
  }

  async deleteSong(workspaceId: string, songId: string) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    return this.songsRepo.updateById(songId, { isArchived: true });
  }
}
