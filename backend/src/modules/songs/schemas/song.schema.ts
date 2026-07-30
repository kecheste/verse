import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type SongDocument = HydratedDocument<Song>;

export enum SongStatus {
  DRAFT = 'DRAFT',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  RELEASED = 'RELEASED',
  ARCHIVED = 'ARCHIVED',
}

@Schema({ timestamps: true, collection: 'songs' })
export class Song {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Album' })
  albumId?: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, enum: SongStatus, default: SongStatus.DRAFT })
  status: SongStatus;

  @Prop({ trim: true })
  key?: string;

  @Prop({ min: 20, max: 300 })
  bpm?: number;

  @Prop({ trim: true, default: '4/4' })
  timeSignature?: string;

  @Prop({ trim: true })
  genre?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop()
  coverImageUrl?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy: MongooseSchema.Types.ObjectId;

  @Prop({ default: false })
  isArchived: boolean;
}

export const SongSchema = SchemaFactory.createForClass(Song);

SongSchema.index({ workspaceId: 1 });
SongSchema.index({ albumId: 1 });
SongSchema.index({ title: 'text', genre: 'text', tags: 'text' });
