"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.friendRequestService = void 0;
const friend_model_1 = require("../../database/model/friend.model");
const database_reposatory_1 = require("../../database/reposaiory/database.reposatory");
const friend_model_2 = require("../../database/model/friend.model");
const user_model_1 = require("../../database/model/user.model");
const mongoose_1 = __importStar(require("mongoose"));
const error_exception_1 = require("../../common/exceptions/error.exception");
const notification_service_1 = require("../../common/service/notification.service");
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
            const fcmToken = await notification_service_1.notificationService.getFCM(receiver._id.toString());
            if (fcmToken) {
                try {
                    await notification_service_1.notificationService.sendNotification({
                        token: fcmToken,
                        notification: {
                            title: "New Friend Request",
                            body: `${sender.name ?? "Someone"} sent you a friend request.`,
                        },
                    });
                }
                catch (error) {
                    console.error("Failed to send friend request notification:", error);
                }
            }
            return addedRequest;
        }
        else {
            throw new error_exception_1.BadRequestException("Failed to send friend request");
        }
    }
    async getRequests(userId) {
        let data = await this.friendRequests.findAll({
            filter: { receiverId: userId, isDeleted: false },
        });
        if (data.length == 0) {
            throw new error_exception_1.NotFoundException("no friend request");
        }
        return data;
    }
    async acceptRequest(userId, requestId) {
        let data = await this.friendRequests.findOne({
            filter: { _id: requestId, receiverId: userId },
        });
        if (!data || data.status == friend_model_1.FriendStatus.ACCEPTED) {
            throw new error_exception_1.BadRequestException("request not valid");
        }
        else {
            let senderData = await this.userRepo.findById(String(data.senderId));
            let receiverData = await this.userRepo.findById(String(data.receiverId));
            if (!senderData || !receiverData) {
                throw new error_exception_1.BadRequestException("user deleted");
            }
            data.status = friend_model_1.FriendStatus.ACCEPTED;
            data.isDeleted = true;
            senderData.friends?.push(new mongoose_1.Types.ObjectId(data.receiverId));
            receiverData.friends?.push(new mongoose_1.Types.ObjectId(data.senderId));
            data.save();
            senderData.save();
            receiverData.save();
            return {
                message: "friend request accepted",
            };
        }
    }
    async cancelRequest(userId, requestId) {
        let data = await this.friendRequests.findOne({
            filter: { _id: requestId, receiverId: userId },
        });
        if (!data || data.status == friend_model_1.FriendStatus.ACCEPTED) {
            throw new error_exception_1.BadRequestException("your request already accepted");
        }
        else {
            data.status = friend_model_1.FriendStatus.REJECTED;
            data.isDeleted = true;
            return {
                message: "friend request canceled",
            };
        }
    }
}
exports.friendRequestService = new FriendRequestService();
