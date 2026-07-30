import { Types } from 'mongoose';

export const isValidObjectId = (id: string): boolean =>
  Types.ObjectId.isValid(id) && new Types.ObjectId(id).toString() === id;

export const toObjectId = (id: string): Types.ObjectId => new Types.ObjectId(id);

export const objectIdToString = (id: Types.ObjectId | string): string =>
  id.toString();
