import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type AnalysisResultDocument = HydratedDocument<AnalysisResult>;

export enum AnalysisStatus {
  QUEUED = 'QUEUED',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED',
}

@Schema({ timestamps: true, collection: 'analysis_results' })
export class AnalysisResult {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song', required: true })
  songId: Types.ObjectId;

  @Prop({ required: true })
  versionId: string;

  @Prop({ required: true })
  analyzer: string;

  @Prop({ required: true })
  analyzerVersion: string;

  @Prop()
  modelVersion?: string;

  @Prop({ required: true, enum: AnalysisStatus, default: AnalysisStatus.QUEUED })
  status: AnalysisStatus;

  @Prop({ type: MongooseSchema.Types.Mixed })
  data?: any;

  @Prop()
  errorMessage?: string;
}

export const AnalysisResultSchema = SchemaFactory.createForClass(AnalysisResult);

AnalysisResultSchema.index({ songId: 1, analyzer: 1, versionId: 1 });
