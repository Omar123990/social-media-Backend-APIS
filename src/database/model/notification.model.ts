import { model, Schema, Types } from "mongoose";
import {
  INotification,
  NotificationType,
} from "../../common/types/notification.type";

const notificationSchema = new Schema<INotification>(
  {
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    type: {
      type: String,
      enum: Object.values(NotificationType),
      required: true,
    },
    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    target_type: {
      type: String,
      enum: ["post", "comment", "user", "follow", "friend_request"],
      required: true,
    },
    is_read: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  { timestamps: true },
);

notificationSchema.index({ recipient_id: 1, createdAt: -1 });

export const NotificationModel = model<INotification>(
  "Notification",
  notificationSchema,
);
