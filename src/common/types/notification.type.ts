import { Types } from "mongoose";

export interface INotification {
  _id?: Types.ObjectId;
  notification_id: Types.ObjectId;
  recipient_id: Types.ObjectId | string;
  sender_id: Types.ObjectId | string;
  type: string;
  target_id: Types.ObjectId | string;
  is_read: boolean;
  created_at: Date;
}
