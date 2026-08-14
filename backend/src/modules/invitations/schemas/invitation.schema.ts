import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Schema as MongooseSchema } from 'mongoose';
import { Role } from '../../../common/enums/role.enum';

export type InvitationDocument = HydratedDocument<Invitation>;

@Schema({ timestamps: true, collection: 'invitations' })
export class Invitation {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Workspace', required: true })
  workspaceId: MongooseSchema.Types.ObjectId;

  @Prop({ required: true, lowercase: true, trim: true })
  email: string;

  @Prop({ required: true, type: String, enum: Role, default: Role.Viewer })
  role: Role;

  @Prop({ required: true, unique: true })
  token: string;

  @Prop({ required: true })
  expiresAt: Date;

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'User', required: true })
  invitedBy: MongooseSchema.Types.ObjectId;

  @Prop({ default: 'pending', enum: ['pending', 'accepted', 'expired'] })
  status: string;
}

export const InvitationSchema = SchemaFactory.createForClass(Invitation);

InvitationSchema.index({ token: 1 });
InvitationSchema.index({ workspaceId: 1, email: 1 });
