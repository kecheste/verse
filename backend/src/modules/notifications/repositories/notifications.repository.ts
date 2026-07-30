import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { BaseRepository } from '../../../common/repositories/base.repository';
import {
  Notification,
  NotificationDocument,
} from '../schemas/notification.schema';

@Injectable()
export class NotificationsRepository extends BaseRepository<NotificationDocument> {
  constructor(
    @InjectModel(Notification.name)
    notificationModel: Model<NotificationDocument>,
  ) {
    super(notificationModel);
  }

  async findByRecipient(recipientId: string): Promise<NotificationDocument[]> {
    return this.model
      .find({ recipientId: new Types.ObjectId(recipientId) })
      .sort({ createdAt: -1 })
      .limit(50)
      .exec();
  }

  async markAllAsRead(recipientId: string): Promise<void> {
    await this.model
      .updateMany(
        { recipientId: new Types.ObjectId(recipientId), isRead: false },
        { $set: { isRead: true } },
      )
      .exec();
  }
}
