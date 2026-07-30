import { Injectable, Logger } from '@nestjs/common';
import * as Y from 'yjs';
import { LyricsRepository } from '../../modules/lyrics/repositories/lyrics.repository';

@Injectable()
export class YjsService {
  private readonly logger = new Logger(YjsService.name);
  private docs = new Map<string, Y.Doc>();

  constructor(private readonly lyricsRepo: LyricsRepository) {}

  getOrCreateDoc(songId: string): Y.Doc {
    let doc = this.docs.get(songId);
    if (!doc) {
      doc = new Y.Doc();
      this.docs.set(songId, doc);

      // Load existing document state from database if available
      this.loadDocFromDb(songId, doc);
    }
    return doc;
  }

  private async loadDocFromDb(songId: string, doc: Y.Doc) {
    try {
      const lyric = await this.lyricsRepo.findBySongId(songId);
      if (lyric && lyric.content && lyric.content.yjsState) {
        const updateBuffer = Buffer.from(lyric.content.yjsState, 'base64');
        Y.applyUpdate(doc, new Uint8Array(updateBuffer));
        this.logger.log(`Loaded Y.Doc state for song ${songId}`);
      }
    } catch (err) {
      this.logger.error(
        `Error loading Y.Doc for song ${songId}: ${err.message}`,
      );
    }
  }

  async applyUpdate(
    songId: string,
    update: Uint8Array,
    workspaceId: string,
    userId?: string,
  ): Promise<Uint8Array> {
    const doc = this.getOrCreateDoc(songId);
    Y.applyUpdate(doc, update);

    // Save doc snapshot to DB
    const state = Y.encodeStateAsUpdate(doc);
    const base64State = Buffer.from(state).toString('base64');

    const text = doc.getText('lyricText').toString();

    await this.lyricsRepo.upsertBySongId(
      songId,
      workspaceId,
      {
        plainText: text,
        content: { yjsState: base64State },
      },
      userId,
    );

    return state;
  }

  getStateVector(songId: string): Uint8Array {
    const doc = this.getOrCreateDoc(songId);
    return Y.encodeStateVector(doc);
  }
}
