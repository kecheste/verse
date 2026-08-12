import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, UpdateQuery } from 'mongoose';
import { SplitSheet, SplitSheetDocument } from '../schemas/split-sheet.schema';

@Injectable()
export class SplitSheetsRepository {
  constructor(
    @InjectModel(SplitSheet.name) private splitSheetModel: Model<SplitSheetDocument>,
  ) {}

  async create(data: Partial<SplitSheet>): Promise<SplitSheetDocument> {
    const splitSheet = new this.splitSheetModel(data);
    return splitSheet.save();
  }

  async findBySongId(songId: string | Types.ObjectId): Promise<SplitSheetDocument | null> {
    return this.splitSheetModel.findOne({ songId }).exec();
  }

  async findById(id: string | Types.ObjectId): Promise<SplitSheetDocument | null> {
    return this.splitSheetModel.findById(id).exec();
  }

  async update(id: string | Types.ObjectId, update: UpdateQuery<SplitSheetDocument>): Promise<SplitSheetDocument | null> {
    return this.splitSheetModel
      .findByIdAndUpdate(id, update, { new: true })
      .exec();
  }

  async delete(id: string | Types.ObjectId): Promise<boolean> {
    const result = await this.splitSheetModel.deleteOne({ _id: id }).exec();
    return result.deletedCount === 1;
  }
}
