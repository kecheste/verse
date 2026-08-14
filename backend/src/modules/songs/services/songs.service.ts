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

  override async findById(id: string): Promise<SongDocument | null> {
    const song = await this.songsRepo.findById(id);
    if (!song) return null;

    try {
      const lyric = await this.lyricsService.getLyricsBySong(song.workspaceId.toString(), id);
      if (lyric) {
        const songObj = song.toObject ? song.toObject() : song;
        return {
          ...songObj,
          lyrics: lyric.plainText || '',
          musicalDocument: lyric.content || null,
        } as any;
      }
    } catch (err) {
      // Ignore or log error
    }

    return song;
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

    if (dto.musicalDocument) {
      const doc = dto.musicalDocument;
      
      // Update key & bpm in song metadata
      if (doc.keySignature) {
        dto.key = `${doc.keySignature.root} ${doc.keySignature.scale}`;
      }
      
      if (doc.tempo && doc.tempo.bpm) {
        dto.bpm = doc.tempo.bpm;
      }

      // Extract plainText
      let plainText = '';
      if (Array.isArray(doc.lyrics)) {
        plainText = doc.lyrics.map((l: any) => l.rawText).join('\n');
      }

      // Map sections
      const sections = Array.isArray(doc.sections)
        ? doc.sections.map((s: any) => ({
            id: s.id,
            name: s.name,
            type: s.type || 'Verse',
          }))
        : [];

      // Save to lyrics service
      await this.lyricsService.updateLyrics(workspaceId, songId, song.createdBy.toString(), {
        plainText,
        content: doc,
        sections,
      });
    }

    const { musicalDocument, ...songUpdateData } = dto;

    await this.songsRepo.updateById(songId, {
      ...songUpdateData,
      albumId: songUpdateData.albumId ? (songUpdateData.albumId as any) : undefined,
    });

    return this.findById(songId) as any;
  }

  async deleteSong(workspaceId: string, songId: string) {
    const song = await this.songsRepo.findById(songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    return this.songsRepo.updateById(songId, { isArchived: true });
  }
}
