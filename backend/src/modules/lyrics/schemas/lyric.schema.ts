import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type LyricDocument = HydratedDocument<Lyric>;

@Schema({ _id: false })
export class LyricSection {
  @Prop({ required: true })
  id: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, default: 'Verse' })
  type: string;
}

const LyricSectionSchema = SchemaFactory.createForClass(LyricSection);

@Schema({ timestamps: true, collection: 'lyrics' })
export class Lyric {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song', required: true, unique: true })
  songId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ default: '' })
  plainText: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  content: Record<string, any>;

  @Prop({ type: [LyricSectionSchema], default: [] })
  sections: LyricSection[];

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  updatedBy?: MongooseSchema.Types.ObjectId;
}

export const LyricSchema = SchemaFactory.createForClass(Lyric);

LyricSchema.index({ songId: 1 });
LyricSchema.index({ workspaceId: 1 });
LyricSchema.index({ plainText: 'text' });
