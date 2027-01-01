import { FriendStatus, IFriend } from "../../database/model/friend.model";
import { DatabaseRepository } from "../../database/repository/database.repository";
import { friendModel } from "../../database/model/friend.model";
import { userModel } from "../../database/model/user.model";
import { IUser } from "../../common/types/user.type";
import mongoose, { _QueryFilter, Types } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exceptions/error.exception";
import { NotificationType } from "../../common/types/notification.type";
import { notificationCenter } from "../notification/notification.service";

class FriendRequestService {
  private friendRequests = new DatabaseRepository<IFriend>(friendModel);
  private userRepo = new DatabaseRepository<IUser>(userModel);

  async sendFriendRequest(senderId: string, receiverId: string) {
    const sender = await this.userRepo.findById(senderId);
    const receiver = await this.userRepo.findById(receiverId);

    if (!sender?._id || !receiver?._id) {
      throw new NotFoundException("Sender or receiver not found");
    }
    if (sender._id == receiver._id) {
      throw new BadRequestException("Can't send friend request to yourself");
    }
    let existingRequest = await this.friendRequests.findOne({
      filter: {
        senderId: sender._id,
        receiverId: receiver._id,
        status: FriendStatus.PENDING,
      },
    });
    if (existingRequest) {
      throw new BadRequestException("Friend request already sent");
    }
    let addedRequest = await this.friendRequests.create({
      senderId: new mongoose.Types.ObjectId(senderId),
      receiverId: new mongoose.Types.ObjectId(receiverId),
    });
    if (addedRequest) {
      if (addedRequest._id) {
        await notificationCenter.create({
          recipientId: receiver._id.toString(),
          senderId: sender._id.toString(),
          targetId: addedRequest._id.toString(),
          targetType: "friend_request",
          type: NotificationType.FRIEND_REQUEST,
          title: "New friend request",
          body: "You received a friend request.",
        });
      }

      return addedRequest;
    } else {
      throw new BadRequestException("Failed to send friend request");
    }
  }
  async getRequests(userId: string) {
    let data = await this.friendRequests.findAll({
      filter: { receiverId: userId, isDeleted: false },
    });
    if (data.length == 0) {
      throw new NotFoundException("no friend request");
    }
    return data;
  }
  async acceptRequest(userId: string, requestId: string) {
    let data = await this.friendRequests.findOne({
      filter: { _id: requestId, receiverId: userId },
    });
    if (!data || data.status == FriendStatus.ACCEPTED) {
      throw new BadRequestException("request not valid");
    } else {
      let senderData = await this.userRepo.findById(String(data.senderId));
      let receiverData = await this.userRepo.findById(String(data.receiverId));
      if (!senderData || !receiverData) {
        throw new BadRequestException("user deleted");
      }
      data.status = FriendStatus.ACCEPTED;
      data.isDeleted = true;
      senderData.friends?.push(new Types.ObjectId(data.receiverId));
      receiverData.friends?.push(new Types.ObjectId(data.senderId));
      data.save();
      senderData.save();
      receiverData.save();
      return {
        message: "friend request accepted",
      };
    }
  }
  async cancelRequest(userId: string, requestId: string) {
    let data = await this.friendRequests.findOne({
      filter: { _id: requestId, receiverId: userId },
    });
    if (!data || data.status == FriendStatus.ACCEPTED) {
      throw new BadRequestException("your request already accepted");
    } else {
      data.status = FriendStatus.REJECTED;
      data.isDeleted = true;
      return {
        message: "friend request canceled",
      };
    }
  }
}

export const friendRequestService = new FriendRequestService();
