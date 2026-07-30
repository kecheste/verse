import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { AudioDocument } from '../schemas/audio.schema';
import { AudioRepository } from '../repositories/audio.repository';
import { StorageService } from '../../storage/services/storage.service';
import { CreateAudioDto } from '../dto/audio.dto';

@Injectable()
export class AudioService extends BaseService<AudioDocument> {
  constructor(
    private readonly audioRepo: AudioRepository,
    private readonly storageService: StorageService,
  ) {
    super(audioRepo);
  }

  async saveAudioMetadata(
    workspaceId: string,
    userId: string,
    dto: CreateAudioDto,
  ) {
    return this.audioRepo.create({
      title: dto.title,
      songId: dto.songId ? (dto.songId as any) : undefined,
      workspaceId: workspaceId as any,
      objectName: dto.objectName,
      bucket: dto.bucket,
      mimeType: dto.mimeType,
      fileSize: dto.fileSize,
      durationSeconds: dto.durationSeconds ?? 0,
      tags: dto.tags ?? [],
      uploadedBy: userId as any,
    });
  }

  async getSongAudioFiles(workspaceId: string, songId: string) {
    const files = await this.audioRepo.findBySongId(songId);
    return Promise.all(
      files.map(async (file) => {
        const downloadUrl = await this.storageService.getPresignedDownloadUrl(
          file.bucket,
          file.objectName,
        );
        return {
          ...file.toObject(),
          downloadUrl,
        };
      }),
    );
  }

  async getWorkspaceAudioFiles(workspaceId: string) {
    const files = await this.audioRepo.findByWorkspace(workspaceId);
    return Promise.all(
      files.map(async (file) => {
        const downloadUrl = await this.storageService.getPresignedDownloadUrl(
          file.bucket,
          file.objectName,
        );
        return {
          ...file.toObject(),
          downloadUrl,
        };
      }),
    );
  }

  async deleteAudioFile(workspaceId: string, audioId: string) {
    const file = await this.audioRepo.findById(audioId);
    if (!file || file.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Audio file not found');
    }

    await this.storageService.deleteFile(file.bucket, file.objectName);
    return this.audioRepo.deleteById(audioId);
  }
}
