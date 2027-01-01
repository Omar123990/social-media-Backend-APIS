import { Types } from "mongoose";

export enum ReactionEnum {
  LIKE,
  LOVE,
  WOW,
  SAD,
  HATE,
}
export enum PostPrivacyEnum {
  ALL,
  FRIENDS,
  ME,
}
export interface IReaction {
  createdAt: Date;
  updatedAt: Date;
  createdBy: Types.ObjectId;
  reaction: ReactionEnum;
}
export interface IPost {
  _id?: Types.ObjectId;
  userId: Types.ObjectId | String;
  content: String;
  createdAt?: Date;
  updatedAt?: Date;
  image?: String;
  attachments?: String[];
  mentions?: Types.ObjectId[];
  tags?: String[];
  reactions?: IReaction[];
  privacy?: PostPrivacyEnum;
  sharedBy?: Types.ObjectId[];
  allowShare?: boolean;
  allowComment?: boolean;
  allowReactions?: boolean;
  isDeleted?: boolean;
  createdBy?: Types.ObjectId;
}
