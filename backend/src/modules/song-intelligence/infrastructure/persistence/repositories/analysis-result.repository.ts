import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types, FilterQuery } from 'mongoose';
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

  async findBySongId(songId: string | Types.ObjectId, query?: any, includeData = false): Promise<AnalysisResultDocument[]> {
    const filter: FilterQuery<AnalysisResultDocument> = { songId: new Types.ObjectId(songId) };
    
    if (query) {
      if (query.analyzer || query.category) {
        filter.analyzer = query.analyzer || query.category;
      }
      if (query.revision || query.versionId) {
        filter.versionId = query.revision || query.versionId;
      }
      if (query.status) {
        filter.status = query.status;
      }
      // Depending on how severity/type is structured in the data
      if (query.severity) {
        filter['data.severity'] = query.severity;
      }
      if (query.type) {
        filter['data.type'] = query.type;
      }
    }
    
    const projection = includeData ? {} : { data: 0 };
    return this.analysisResultModel.find(filter, projection).sort({ createdAt: -1 }).exec();
  }

  async updateStatus(id: string | Types.ObjectId, status: string, data?: any, errorMessage?: string): Promise<AnalysisResultDocument | null> {
    return this.analysisResultModel.findByIdAndUpdate(
      id,
      { $set: { status, data, errorMessage } },
      { new: true }
    ).exec();
  }
}
