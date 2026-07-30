import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';

export type CommentDocument = HydratedDocument<Comment>;

@Schema({ timestamps: true, collection: 'comments' })
export class Comment {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Song', required: true })
  songId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, trim: true })
  content: string;

  @Prop({ trim: true })
  sectionId?: string;

  @Prop()
  lineIndex?: number;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Comment' })
  parentId?: MongooseSchema.Types.ObjectId;

  @Prop({ default: false })
  isResolved: boolean;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  resolvedBy?: MongooseSchema.Types.ObjectId;
}

export const CommentSchema = SchemaFactory.createForClass(Comment);

CommentSchema.index({ songId: 1, createdAt: -1 });
CommentSchema.index({ workspaceId: 1 });
CommentSchema.index({ parentId: 1 });
