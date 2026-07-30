import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AudioDocument = HydratedDocument<AudioFile>;

@Schema({ timestamps: true, collection: 'audio_files' })
export class AudioFile {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song' })
  songId?: MongooseSchema.Types.ObjectId;

  @Prop({
    type: MongooseSchema.Types.ObjectId,
    ref: 'Workspace',
    required: true,
  })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true })
  objectName: string;

  @Prop({ required: true })
  bucket: string;

  @Prop({ required: true })
  mimeType: string;

  @Prop({ required: true })
  fileSize: number;

  @Prop({ default: 0 })
  durationSeconds: number;

  @Prop({ type: [Number], default: [] })
  waveformData: number[];

  @Prop({ type: [String], default: [] })
  tags: string[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  uploadedBy: MongooseSchema.Types.ObjectId;
}

export const AudioSchema = SchemaFactory.createForClass(AudioFile);

AudioSchema.index({ workspaceId: 1 });
AudioSchema.index({ songId: 1 });
