import { Injectable, NotFoundException } from '@nestjs/common';
import { BaseService } from '../../../common/services/base.service';
import { NotificationDocument } from '../schemas/notification.schema';
import { NotificationsRepository } from '../repositories/notifications.repository';
import { CreateNotificationDto } from '../dto/notification.dto';

@Injectable()
export class NotificationsService extends BaseService<NotificationDocument> {
  constructor(private readonly notificationsRepo: NotificationsRepository) {
    super(notificationsRepo);
  }

  async createNotification(dto: CreateNotificationDto) {
    return this.notificationsRepo.create({
      recipientId: dto.recipientId as any,
      workspaceId: dto.workspaceId ? (dto.workspaceId as any) : undefined,
      type: dto.type,
      title: dto.title,
      message: dto.message,
      payload: dto.payload ?? {},
      isRead: false,
    });
  }

  async getUserNotifications(userId: string) {
    return this.notificationsRepo.findByRecipient(userId);
  }

  async markAsRead(userId: string, notificationId: string) {
    const notification = await this.notificationsRepo.findById(notificationId);
    if (!notification || notification.recipientId.toString() !== userId) {
      throw new NotFoundException('Notification not found');
    }

    return this.notificationsRepo.updateById(notificationId, { isRead: true });
  }

  async markAllAsRead(userId: string) {
    await this.notificationsRepo.markAllAsRead(userId);
    return { success: true };
  }
}
