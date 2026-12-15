import { model, Schema, Types } from "mongoose";
import { INotification } from "../../common/types/notification.type";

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
  },
  { timestamps: true },
);


export const NotificationModel = model<INotification>(
  "Notification",
  notificationSchema,
);
