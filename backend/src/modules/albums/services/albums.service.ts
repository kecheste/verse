import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { AlbumDocument } from '../schemas/album.schema';
import { AlbumsRepository } from '../repositories/albums.repository';
import { CreateAlbumDto, UpdateAlbumDto, ReorderTracksDto } from '../dto/album.dto';

@Injectable()
export class AlbumsService extends BaseService<AlbumDocument> {
  constructor(private readonly albumsRepo: AlbumsRepository) {
    super(albumsRepo);
  }

  async createAlbum(workspaceId: string, userId: string, dto: CreateAlbumDto) {
    return this.albumsRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      createdBy: userId as any,
      releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
    });
  }

  async getWorkspaceAlbums(workspaceId: string) {
    return this.albumsRepo.findByWorkspace(workspaceId);
  }

  async updateAlbum(workspaceId: string, albumId: string, dto: UpdateAlbumDto) {
    const album = await this.albumsRepo.findById(albumId);
    if (!album || album.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Album not found in workspace');
    }

    return this.albumsRepo.updateById(albumId, {
      ...dto,
      releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
    });
  }

  async reorderTracks(workspaceId: string, albumId: string, dto: ReorderTracksDto) {
    const album = await this.albumsRepo.findById(albumId);
    if (!album || album.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Album not found in workspace');
    }

    return this.albumsRepo.updateById(albumId, {
      trackOrder: dto.trackOrder.map((id) => id as any),
    });
  }

  async deleteAlbum(workspaceId: string, albumId: string) {
    const album = await this.albumsRepo.findById(albumId);
    if (!album || album.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Album not found in workspace');
    }

    return this.albumsRepo.deleteById(albumId);
  }
}
