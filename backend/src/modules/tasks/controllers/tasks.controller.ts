import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/auth.guard';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { CurrentWorkspace } from '../../../common/decorators/current-workspace.decorator';
import { Roles } from '../../../common/decorators/roles.decorator';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { WorkspaceGuard } from '../../../common/guards/workspace.guard';
import { Role } from '../../../common/enums/role.enum';
import { TasksService } from '../services/tasks.service';
import { CreateTaskDto, UpdateTaskDto } from '../dto/task.dto';
import { ObjectIdPipe } from '../../../common/pipes/object-id.pipe';

@ApiTags('Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, WorkspaceGuard, RolesGuard)
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Create a new task' })
  async createTask(
    @CurrentWorkspace() workspaceId: string,
    @CurrentUser('id') userId: string,
    @Body() dto: CreateTaskDto,
  ) {
    return this.tasksService.createTask(workspaceId, userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all tasks in current workspace' })
  async getTasks(@CurrentWorkspace() workspaceId: string) {
    return this.tasksService.getWorkspaceTasks(workspaceId);
  }

  @Get('song/:songId')
  @ApiOperation({ summary: 'List all tasks associated with a song' })
  async getSongTasks(
    @CurrentWorkspace() workspaceId: string,
    @Param('songId', ObjectIdPipe) songId: string,
  ) {
    return this.tasksService.getSongTasks(workspaceId, songId);
  }

  @Patch(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Update a task' })
  async updateTask(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
    @Body() dto: UpdateTaskDto,
  ) {
    return this.tasksService.updateTask(workspaceId, id, dto);
  }

  @Delete(':id')
  @Roles(Role.Owner, Role.Admin, Role.Editor)
  @ApiOperation({ summary: 'Delete a task' })
  async deleteTask(
    @CurrentWorkspace() workspaceId: string,
    @Param('id', ObjectIdPipe) id: string,
  ) {
    return this.tasksService.deleteTask(workspaceId, id);
  }
}
