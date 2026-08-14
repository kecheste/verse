import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema, Types } from 'mongoose';
import { Role } from '../../../common/enums/role.enum';

export type MemberDocument = HydratedDocument<Member>;

@Schema({ timestamps: true, collection: 'members' })
export class Member {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: Types.ObjectId;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true, type: String, enum: Role, default: Role.Viewer })
  role: Role;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User' })
  invitedBy?: Types.ObjectId;

  @Prop({ default: 'active', enum: ['active', 'pending'] })
  status: string;
}

export const MemberSchema = SchemaFactory.createForClass(Member);

MemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });
MemberSchema.index({ userId: 1 });
