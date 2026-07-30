import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { TaskDocument } from '../schemas/task.schema';
import { TasksRepository } from '../repositories/tasks.repository';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';

@Injectable()
export class TasksService extends BaseService<TaskDocument> {
  constructor(private readonly tasksRepo: TasksRepository) {
    super(tasksRepo);
  }

  async createTask(workspaceId: string, userId: string, dto: CreateTaskDto) {
    return this.tasksRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      songId: dto.songId ? (dto.songId as any) : undefined,
      assigneeId: dto.assigneeId ? (dto.assigneeId as any) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      createdBy: userId as any,
    });
  }

  async getWorkspaceTasks(workspaceId: string) {
    return this.tasksRepo.findByWorkspace(workspaceId);
  }

  async getSongTasks(workspaceId: string, songId: string) {
    return this.tasksRepo.findBySongId(songId);
  }

  async updateTask(workspaceId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.tasksRepo.findById(taskId);
    if (!task || task.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Task not found in workspace');
    }

    return this.tasksRepo.updateById(taskId, {
      ...dto,
      assigneeId: dto.assigneeId ? (dto.assigneeId as any) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
  }

  async deleteTask(workspaceId: string, taskId: string) {
    const task = await this.tasksRepo.findById(taskId);
    if (!task || task.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Task not found in workspace');
    }

    return this.tasksRepo.deleteById(taskId);
  }
}
