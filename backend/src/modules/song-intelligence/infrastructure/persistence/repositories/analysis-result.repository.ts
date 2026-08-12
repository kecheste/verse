import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { AnalysisResult, AnalysisResultDocument } from '../schemas/analysis-result.schema';

@Injectable()
export class AnalysisResultRepository {
  constructor(
    @InjectModel(AnalysisResult.name) private analysisResultModel: Model<AnalysisResultDocument>,
  ) {}

  async create(data: Partial<AnalysisResult>): Promise<AnalysisResultDocument> {
    const doc = new this.analysisResultModel(data);
    return doc.save();
  }

  async findById(id: string | Types.ObjectId): Promise<AnalysisResultDocument | null> {
    return this.analysisResultModel.findById(id).exec();
  }

  async findBySongId(songId: string | Types.ObjectId): Promise<AnalysisResultDocument[]> {
    return this.analysisResultModel.find({ songId }).exec();
  }

  async updateStatus(id: string | Types.ObjectId, status: string, data?: any, errorMessage?: string): Promise<AnalysisResultDocument | null> {
    return this.analysisResultModel.findByIdAndUpdate(
      id,
      { $set: { status, data, errorMessage } },
      { new: true }
    ).exec();
  }
}
