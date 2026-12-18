"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestService = void 0;
const friend_model_1 = require("../../database/model/friend.model");
const database_reposatory_1 = require("../../database/reposaiory/database.reposatory");
const friend_model_2 = require("../../database/model/friend.model");
const user_model_1 = require("../../database/model/user.model");
const mongoose_1 = __importDefault(require("mongoose"));
const error_exception_1 = require("../../common/exceptions/error.exception");
class FriendRequestService {
    friendRequests = new database_reposatory_1.DatabaseRepository(friend_model_2.friendModel);
    userRepo = new database_reposatory_1.DatabaseRepository(user_model_1.userModel);
    async sendFriendRequest(senderId, receiverId) {
        const sender = await this.userRepo.findById(senderId);
        const receiver = await this.userRepo.findById(receiverId);
        if (!sender?._id || !receiver?._id) {
            throw new error_exception_1.NotFoundException("Sender or receiver not found");
        }
        if (sender._id == receiver._id) {
            throw new error_exception_1.BadRequestException("Can't send friend request to yourself");
        }
        let existingRequest = await this.friendRequests.findOne({
            filter: {
                senderId: sender._id,
                receiverId: receiver._id,
                status: friend_model_1.FriendStatus.PENDING,
            },
        });
        if (existingRequest) {
            throw new error_exception_1.BadRequestException("Friend request already sent");
        }
        let addedRequest = await this.friendRequests.create({
            senderId: new mongoose_1.default.Types.ObjectId(senderId),
            receiverId: new mongoose_1.default.Types.ObjectId(receiverId),
        });
        if (addedRequest) {
            return addedRequest;
        }
        else {
            throw new error_exception_1.BadRequestException("Failed to send friend request");
        }
    }
}
exports.friendRequestService = new FriendRequestService();
