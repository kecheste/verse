import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type AlbumDocument = HydratedDocument<Album>;

@Schema({ timestamps: true, collection: 'albums' })
export class Album {
  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ trim: true })
  artist?: string;

  @Prop({ trim: true })
  description?: string;

  @Prop()
  coverImageUrl?: string;

  @Prop()
  releaseDate?: Date;

  @Prop({ trim: true })
  genre?: string;

  @Prop({ type: [{ type: MongooseSchema.Types.ObjectId, ref: 'Song' }], default: [] })
  trackOrder: MongooseSchema.Types.ObjectId[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  createdBy: MongooseSchema.Types.ObjectId;
}

export const AlbumSchema = SchemaFactory.createForClass(Album);

AlbumSchema.index({ workspaceId: 1 });
AlbumSchema.index({ title: 'text', artist: 'text' });
