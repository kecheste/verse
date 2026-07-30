import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type VersionDocument = HydratedDocument<Version>;

@Schema({ timestamps: true, collection: 'versions' })
export class Version {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song', required: true })
  songId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, trim: true })
  versionName: string;

  @Prop({ required: true })
  versionNumber: number;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  lyricSnapshot: Record<string, any>;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  metadataSnapshot: Record<string, any>;

  @Prop({ trim: true })
  changelog?: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy: MongooseSchema.Types.ObjectId;
}

export const VersionSchema = SchemaFactory.createForClass(Version);

VersionSchema.index({ songId: 1, versionNumber: -1 });
VersionSchema.index({ workspaceId: 1 });
