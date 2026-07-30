import { FilterQuery, Model, UpdateQuery, ClientSession } from 'mongoose';
import { PaginationDto, PaginatedResult } from '../dto/pagination.dto';

export abstract class BaseRepository<T> {
  constructor(protected readonly model: Model<T>) {}

  async create(doc: Partial<T>, session?: ClientSession): Promise<T> {
    const [created] = await this.model.create([doc], { session });
    return created;
  }

  async findById(id: string): Promise<T | null> {
    return this.model.findById(id).exec();
  }

  async findOne(filter: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(filter).exec();
  }

  async findMany(filter: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(filter).exec();
  }

  async findPaginated(
    filter: FilterQuery<T>,
    pagination: PaginationDto,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
  ): Promise<PaginatedResult<T>> {
    const [data, total] = await Promise.all([
      this.model
        .find(filter)
        .sort(sort)
        .skip(pagination.skip)
        .limit(pagination.limit ?? 20)
        .exec(),
      this.model.countDocuments(filter).exec(),
    ]);

    return new PaginatedResult(data, total, pagination);
  }

  async updateById(
    id: string,
    update: UpdateQuery<T>,
    session?: ClientSession,
  ): Promise<T | null> {
    return this.model
      .findByIdAndUpdate(id, update, { new: true, session })
      .exec();
  }

  async deleteById(id: string, session?: ClientSession): Promise<T | null> {
    return this.model.findByIdAndDelete(id, { session }).exec();
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    const result = await this.model.exists(filter).exec();
    return result !== null;
  }
}
