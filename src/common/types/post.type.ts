import { Types } from "mongoose";

export interface IPost {
  _id?: Types.ObjectId;
  userId: Types.ObjectId | string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
  image?: string;
}
