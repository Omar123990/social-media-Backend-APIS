import { Types } from "mongoose";

export enum NotificationType {
  LIKE = "like",
  COMMENT = "comment",
  COMMENT_REPLY = "comment_reply",
  FOLLOW = "follow",
  FRIEND_REQUEST = "friend_request",
}

export type NotificationTargetType =
  | "post"
  | "comment"
  | "user"
  | "follow"
  | "friend_request";

export interface INotification {
  _id?: Types.ObjectId;
  recipient_id: Types.ObjectId | string;
  sender_id: Types.ObjectId | string;
  type: NotificationType;
  target_id: Types.ObjectId | string;
  target_type: NotificationTargetType;
  is_read: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
