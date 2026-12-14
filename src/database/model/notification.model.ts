import { model, Schema, Types } from "mongoose";
import { INotification } from "../../common/types/notification.type";

const notificationSchema = new Schema<INotification>({
  notification_id: {
    type: Schema.Types.ObjectId,
    required: true,
    unique: true,
    default: () => new Types.ObjectId(),
  },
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
    required: true,
  },
  target_id: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  is_read: {
    type: Boolean,
    required: true,
    default: false,
  },
  created_at: {
    type: Date,
    required: true,
    default: Date.now,
  },
});

notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });

export const NotificationModel = model<INotification>(
  "Notification",
  notificationSchema,
);
