import { PipeTransform, Injectable, BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { isValidObjectId } from '../utils/mongo.helpers';

@Injectable()
export class ObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string): string {
    if (!isValidObjectId(value)) {
      throw new BadRequestException(`Invalid ObjectId: ${value}`);
    }

    return value;
  }
}

export const toObjectId = (id: string): Types.ObjectId => new Types.ObjectId(id);
