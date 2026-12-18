import { FriendStatus, IFriend } from "../../database/model/friend.model";
import { DatabaseRepository } from "../../database/reposaiory/database.reposatory";
import { friendModel } from "../../database/model/friend.model";
import { userModel } from "../../database/model/user.model";
import { IUser } from "../../common/types/user.type";
import mongoose, { _QueryFilter } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
} from "../../common/exceptions/error.exception";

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
      return addedRequest;
    } else {
      throw new BadRequestException("Failed to send friend request");
    }
  }
}

export const friendRequestService = new FriendRequestService();
