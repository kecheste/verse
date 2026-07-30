import { Document } from 'mongoose';

export abstract class BaseEntity extends Document {
  createdAt: Date;
  updatedAt: Date;
}
