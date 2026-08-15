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

  private mapAlbum(album: any) {
    if (!album) return null;
    const obj = album.toJSON ? album.toJSON() : album;
    obj.id = obj._id ? obj._id.toString() : obj.id;
    delete obj._id;
    delete obj.__v;
    return obj;
  }

  override async findById(id: string): Promise<any> {
    const album = await this.albumsRepo.findById(id);
    return this.mapAlbum(album);
  }

  async createAlbum(workspaceId: string, userId: string, dto: CreateAlbumDto) {
    const album = await this.albumsRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      createdBy: userId as any,
      releaseDate: dto.releaseDate ? new Date(dto.releaseDate) : undefined,
    });
    return this.mapAlbum(album);
  }

  async getWorkspaceAlbums(workspaceId: string) {
    const albums = await this.albumsRepo.findByWorkspace(workspaceId);
    return albums.map((a) => this.mapAlbum(a));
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
