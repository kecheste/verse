import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { LyricDocument } from '../schemas/lyric.schema';
import { LyricsRepository } from '../repositories/lyrics.repository';
import { UpdateLyricDto } from '../dto/lyric.dto';

@Injectable()
export class LyricsService extends BaseService<LyricDocument> {
  constructor(private readonly lyricsRepo: LyricsRepository) {
    super(lyricsRepo);
  }

  async getLyricsBySong(workspaceId: string, songId: string) {
    let lyric = await this.lyricsRepo.findBySongId(songId);
    if (!lyric) {
      lyric = await this.lyricsRepo.upsertBySongId(songId, workspaceId, {
        plainText: '',
        content: {},
        sections: [],
      });
    }
    return lyric;
  }

  async updateLyrics(workspaceId: string, songId: string, userId: string, dto: UpdateLyricDto) {
    return this.lyricsRepo.upsertBySongId(songId, workspaceId, dto, userId);
  }
}
