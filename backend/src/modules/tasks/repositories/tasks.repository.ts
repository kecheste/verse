import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Task, TaskDocument } from '../schemas/task.schema';

@Injectable()
export class TasksRepository extends BaseRepository<TaskDocument> {
  constructor(
    @InjectModel(Task.name)
    taskModel: Model<TaskDocument>,
  ) {
    super(taskModel);
  }

  async findByWorkspace(workspaceId: string): Promise<TaskDocument[]> {
    return this.model
      .find({ workspaceId: new Types.ObjectId(workspaceId) })
      .populate('assigneeId', 'email firstName lastName avatarUrl')
      .populate('createdBy', 'email firstName lastName avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findBySongId(songId: string): Promise<TaskDocument[]> {
    return this.model
      .find({ songId: new Types.ObjectId(songId) })
      .populate('assigneeId', 'email firstName lastName avatarUrl')
      .sort({ createdAt: -1 })
      .exec();
  }
}
