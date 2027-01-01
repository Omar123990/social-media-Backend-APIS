import { Types } from "mongoose";

export interface IComment {
  _id?: Types.ObjectId;
  postId: Types.ObjectId | string;
  userId: Types.ObjectId | string;
  parentCommentId?: Types.ObjectId | string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export type CommentTreeNode = IComment & {
  replies: CommentTreeNode[];
};
