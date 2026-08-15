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

  private mapTask(task: any) {
    if (!task) return null;
    const obj = task.toJSON ? task.toJSON() : task;
    obj.id = obj._id ? obj._id.toString() : obj.id;
    delete obj._id;
    delete obj.__v;
    return obj;
  }

  override async findById(id: string): Promise<any> {
    const task = await this.tasksRepo.findById(id);
    return this.mapTask(task);
  }

  async createTask(workspaceId: string, userId: string, dto: CreateTaskDto) {
    const task = await this.tasksRepo.create({
      ...dto,
      workspaceId: workspaceId as any,
      songId: dto.songId ? (dto.songId as any) : undefined,
      assigneeId: dto.assigneeId ? (dto.assigneeId as any) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      createdBy: userId as any,
    });
    return this.mapTask(task);
  }

  async getWorkspaceTasks(workspaceId: string) {
    const tasks = await this.tasksRepo.findByWorkspace(workspaceId);
    return tasks.map((t) => this.mapTask(t));
  }

  async getSongTasks(workspaceId: string, songId: string) {
    const tasks = await this.tasksRepo.findBySongId(songId);
    return tasks.map((t) => this.mapTask(t));
  }

  async updateTask(workspaceId: string, taskId: string, dto: UpdateTaskDto) {
    const task = await this.tasksRepo.findById(taskId);
    if (!task || task.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Task not found in workspace');
    }

    const updated = await this.tasksRepo.updateById(taskId, {
      ...dto,
      assigneeId: dto.assigneeId ? (dto.assigneeId as any) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });
    return this.mapTask(updated);
  }

  async deleteTask(workspaceId: string, taskId: string) {
    const task = await this.tasksRepo.findById(taskId);
    if (!task || task.workspaceId.toString() !== workspaceId) {
      throw new NotFoundException('Task not found in workspace');
    }

    return this.tasksRepo.deleteById(taskId);
  }
}
