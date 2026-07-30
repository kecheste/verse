import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import { Workspace, WorkspaceDocument } from '../schemas/workspace.schema';

@Injectable()
export class WorkspacesRepository extends BaseRepository<WorkspaceDocument> {
  constructor(
    @InjectModel(Workspace.name)
    workspaceModel: Model<WorkspaceDocument>,
  ) {
    super(workspaceModel);
  }

  async findBySlug(slug: string): Promise<WorkspaceDocument | null> {
    return this.model.findOne({ slug }).exec();
  }
}
