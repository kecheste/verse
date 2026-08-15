import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { MusicalDocument, MusicalDocumentSchema } from './musical-document.schema';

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

  @Prop({ default: 'C major' })
  musicalKey: string;

  @Prop({ default: 120 })
  bpm: number;

  @Prop({ type: MusicalDocumentSchema })
  musicalDocument?: MusicalDocument;

  @Prop({ trim: true })
  genre?: string;

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'User' }], default: [] })
  collaboratorIds: MongooseSchema.Types.ObjectId[];

  @Prop({ default: '' })
  lyrics: string;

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
