import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';

export type SplitSheetDocument = HydratedDocument<SplitSheet>;

export enum SplitSheetStatus {
  DRAFT = 'DRAFT',
  LOCKED = 'LOCKED',
}

@Schema({ _id: false })
export class SplitSheetParticipant {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, min: 0, max: 100 })
  percentage: number;

  @Prop({ type: Date })
  confirmedAt?: Date;
}

export const SplitSheetParticipantSchema = SchemaFactory.createForClass(SplitSheetParticipant);

@Schema({ timestamps: true, collection: 'split_sheets' })
export class SplitSheet {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song', required: true })
  songId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: Types.ObjectId;

  @Prop({ required: true, enum: SplitSheetStatus, default: SplitSheetStatus.DRAFT })
  status: SplitSheetStatus;

  @Prop({ type: [SplitSheetParticipantSchema], default: [] })
  participants: SplitSheetParticipant[];

  @Prop({ type: Date })
  lockedAt?: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  lockedBy?: Types.ObjectId;
}

export const SplitSheetSchema = SchemaFactory.createForClass(SplitSheet);

SplitSheetSchema.index({ songId: 1 }, { unique: true });
SplitSheetSchema.index({ workspaceId: 1 });
