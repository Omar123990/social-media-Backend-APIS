import mongoose, { Schema } from "mongoose";

export enum FriendStatus {
  PENDING,
  ACCEPTED,
  REJECTED,
}

export interface IFriend {
  _id?: mongoose.Types.ObjectId;
  senderId: mongoose.Types.ObjectId;
  receiverId: mongoose.Types.ObjectId;
  status?: FriendStatus;
  isDeleted?: boolean;
}

const frModel = new Schema<IFriend>(
  {
    senderId: {
      type: mongoose.Types.ObjectId,
      ref: "user",
      required: true,
    },
    receiverId: {
      type: mongoose.Types.ObjectId,
      ref: "user",
      required: true,
    },
    status: {
      type: String,
      enum: FriendStatus,
      default: FriendStatus.PENDING,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export const friendModel = mongoose.model<IFriend>("friend", frModel);
