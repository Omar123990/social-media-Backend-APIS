import { Types } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exceptions/error.exception";
import {
  INotification,
  NotificationTargetType,
  NotificationType,
} from "../../common/types/notification.type";
import { notificationService as pushNotificationService } from "../../common/service/notification.service";
import { NotificationModel } from "../../database/model/notification.model";
import { DatabaseRepository } from "../../database/repository/database.repository";

class NotificationCenterService {
  private readonly notificationRepo =
    new DatabaseRepository<INotification>(NotificationModel);

  public async create({
    recipientId,
    senderId,
    targetId,
    targetType,
    type,
    title,
    body,
  }: {
    recipientId: string;
    senderId: string;
    targetId: string;
    targetType: NotificationTargetType;
    type: NotificationType;
    title: string;
    body: string;
  }) {
    if (recipientId === senderId) {
      return null;
    }

    const notification = await this.notificationRepo.create({
      recipient_id: new Types.ObjectId(recipientId),
      sender_id: new Types.ObjectId(senderId),
      target_id: new Types.ObjectId(targetId),
      target_type: targetType,
      type,
      is_read: false,
    });

    try {
      const token = await pushNotificationService.getFCM(recipientId);
      if (token) {
        await pushNotificationService.sendNotification({
          token,
          notification: { title, body },
        });
      }
    } catch (error) {
      console.error("Failed to deliver activity notification:", error);
    }

    return notification;
  }

  public getForUser(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException("invalid user id");
    }
    return this.notificationRepo
      .findAll({
        filter: { recipient_id: new Types.ObjectId(userId) },
        sort: { createdAt: -1 },
        populate: { path: "sender_id", select: "name userName avatar" },
      })
      .limit(50);
  }

  public async markRead(userId: string, notificationId: unknown) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException("invalid user id");
    }
    if (
      typeof notificationId !== "string" ||
      !Types.ObjectId.isValid(notificationId)
    ) {
      throw new BadRequestException("invalid notification id");
    }
    const notification = await this.notificationRepo.findOneAndUpdate({
      query: {
        _id: new Types.ObjectId(notificationId),
        recipient_id: new Types.ObjectId(userId),
      },
      body: { $set: { is_read: true } },
    });
    if (!notification) {
      throw new NotFoundException("notification not found");
    }
    return notification;
  }
}

export const notificationCenter = new NotificationCenterService();
