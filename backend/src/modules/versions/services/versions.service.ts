import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { VersionDocument } from '../schemas/version.schema';
import { VersionsRepository } from '../repositories/versions.repository';
import { SongsRepository } from '../../songs/repositories/songs.repository';
import { LyricsRepository } from '../../lyrics/repositories/lyrics.repository';
import { CreateVersionDto } from '../dto/version.dto';

@Injectable()
export class VersionsService extends BaseService<VersionDocument> {
  constructor(
    private readonly versionsRepo: VersionsRepository,
    private readonly songsRepo: SongsRepository,
    private readonly lyricsRepo: LyricsRepository,
  ) {
    super(versionsRepo);
  }

  async createSnapshot(workspaceId: string, userId: string, dto: CreateVersionDto) {
    const song = await this.songsRepo.findById(dto.songId);
    if (!song || song.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Song not found in workspace');
    }

    const lyrics = await this.lyricsRepo.findBySongId(dto.songId);
    const latestVersion = await this.versionsRepo.getLatestVersionNumber(dto.songId);

    return this.versionsRepo.create({
      songId: dto.songId as any,
      workspaceId: workspaceId as any,
      versionName: dto.versionName,
      versionNumber: latestVersion + 1,
      lyricSnapshot: lyrics
        ? {
            plainText: lyrics.plainText,
            content: lyrics.content,
            sections: lyrics.sections,
          }
        : { plainText: '', content: {}, sections: [] },
      metadataSnapshot: {
        title: song.title,
        status: song.status,
        key: song.key,
        bpm: song.bpm,
        timeSignature: song.timeSignature,
        genre: song.genre,
        tags: song.tags,
      },
      changelog: dto.changelog,
      createdBy: userId as any,
    });
  }

  async getSongVersions(workspaceId: string, songId: string) {
    return this.versionsRepo.findBySongId(songId);
  }

  async restoreVersion(workspaceId: string, songId: string, versionId: string, userId: string) {
    const version = await this.versionsRepo.findById(versionId);
    if (!version || version.songId.toString() !== songId || version.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Version snapshot not found');
    }

    // Restore song metadata
    await this.songsRepo.updateById(songId, version.metadataSnapshot);

    // Restore lyrics content
    await this.lyricsRepo.upsertBySongId(songId, workspaceId, version.lyricSnapshot, userId);

    return { success: true, restoredVersionNumber: version.versionNumber };
  }
}
