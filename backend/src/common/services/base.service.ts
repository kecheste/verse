import { NotFoundException } from '@nestjs/common';
import { BaseRepository } from '../repositories/base.repository';

export abstract class BaseService<T> {
  constructor(protected readonly repository: BaseRepository<T>) {}

  async findByIdOrFail(id: string): Promise<T> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    return entity;
  }

  protected abstract get entityName(): string;
}
