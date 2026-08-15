import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { SongDocument } from '../schemas/song.schema';
import { SongsRepository } from '../repositories/songs.repository';
import { CreateSongDto, UpdateSongDto, QuerySongsDto } from '../dto/song.dto';
import { LyricsService } from '../../lyrics/services/lyrics.service';

@Injectable()
export class SongsService extends BaseService<SongDocument> {
  constructor(
    private readonly songsRepo: SongsRepository,
    private readonly lyricsService: LyricsService,
  ) {
    super(songsRepo);
  }

  private mapSong(song: any) {
    if (!song) return null;
    const obj = song.toJSON ? song.toJSON() : song;
    obj.id = obj._id ? obj._id.toString() : obj.id;
    obj.collaboratorIds = obj.collaboratorIds || [];
    obj.tags = obj.tags || [];
    if (obj.musicalDocument && Object.keys(obj.musicalDocument).length === 0) {
      delete obj.musicalDocument;
    }
    delete obj._id;
    delete obj.__v;
    return obj;
  }

  override async findById(id: string): Promise<any> {
    const song = await this.songsRepo.findById(id);
    return this.mapSong(song);
  }

  async createSong(workspaceId: string, userId: string, dto: CreateSongDto) {
    const song = await this.songsRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      albumId: dto.albumId ? (dto.albumId as any) : undefined,
      createdBy: userId as any,
    });
    return this.mapSong(song);
  }

  async getWorkspaceSongs(workspaceId: string, query: QuerySongsDto) {
    const result = await this.songsRepo.findWorkspaceSongs(workspaceId, query);
    result.items = result.items.map((s) => this.mapSong(s)) as any;
    return result;
  }

  async updateSong(workspaceId: string, songId: string, dto: UpdateSongDto) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    const { ...songUpdateData } = dto;

    await this.songsRepo.updateById(songId, {
      ...songUpdateData,
      albumId: songUpdateData.albumId ? (songUpdateData.albumId as any) : undefined,
    });

    return this.findById(songId);
  }

  async updateDocument(workspaceId: string, songId: string, document: any) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    await this.songsRepo.updateById(songId, {
      musicalDocument: document,
    });

    return this.findById(songId);
  }

  async deleteSong(workspaceId: string, songId: string) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    return this.songsRepo.updateById(songId, { isArchived: true });
  }
}
