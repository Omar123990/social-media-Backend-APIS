import { Types } from "mongoose";

export interface IChatConversation {
  _id?: Types.ObjectId;
  name: string;
  createdBy: Types.ObjectId | string;
  members: Array<Types.ObjectId | string>;
  lastMessageAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IChatMessage {
  _id?: Types.ObjectId;
  conversationId: Types.ObjectId | string;
  senderId: Types.ObjectId | string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}
