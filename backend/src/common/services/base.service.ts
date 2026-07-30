import { NotFoundException } from '@nestjs/common';
import { BaseRepository } from '../repositories/base.repository';

export abstract class BaseService<T> {
  constructor(protected readonly repository: BaseRepository<T>) {}

  async findById(id: string): Promise<T | null> {
    return this.repository.findById(id);
  }

  async findByIdOrFail(id: string): Promise<T> {
    const entity = await this.repository.findById(id);

    if (!entity) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    return entity;
  }

  protected get entityName(): string {
    return 'Entity';
  }
}
