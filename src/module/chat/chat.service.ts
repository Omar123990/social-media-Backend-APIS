import { Types } from "mongoose";
import {
  BadRequestException,
  NotFoundException,
  UnauthorizedException,
} from "../../common/exceptions/error.exception";
import {
  IChatConversation,
  IChatMessage,
} from "../../common/types/chat.type";
import { ChatConversationModel } from "../../database/model/chat-conversation.model";
import { ChatMessageModel } from "../../database/model/chat-message.model";
import { DatabaseRepository } from "../../database/repository/database.repository";

export class ChatService {
  private readonly conversationRepo =
    new DatabaseRepository<IChatConversation>(ChatConversationModel);
  private readonly messageRepo =
    new DatabaseRepository<IChatMessage>(ChatMessageModel);

  private getUserId(userId: unknown): Types.ObjectId {
    if (typeof userId !== "string" || !Types.ObjectId.isValid(userId)) {
      throw new UnauthorizedException("authentication required");
    }
    return new Types.ObjectId(userId);
  }

  private getRoomId(roomId: unknown): Types.ObjectId {
    if (typeof roomId !== "string" || !Types.ObjectId.isValid(roomId)) {
      throw new BadRequestException("invalid chat room id");
    }
    return new Types.ObjectId(roomId);
  }

  public async createRoom(userId: unknown, rawName: unknown) {
    const creatorId = this.getUserId(userId);
    if (typeof rawName !== "string") {
      throw new BadRequestException("room name is required");
    }
    const name = rawName.trim();
    if (name.length === 0 || name.length > 80) {
      throw new BadRequestException("room name must be between 1 and 80 characters");
    }
    return this.conversationRepo.create({
      name,
      createdBy: creatorId,
      members: [creatorId],
    });
  }

  public async joinRoom(userId: unknown, roomId: unknown) {
    const memberId = this.getUserId(userId);
    const conversationId = this.getRoomId(roomId);
    const conversation = await this.conversationRepo.findOneAndUpdate({
      query: { _id: conversationId },
      body: { $addToSet: { members: memberId } },
    });
    if (!conversation) {
      throw new NotFoundException("chat room not found");
    }
    return conversation;
  }

  public async getRooms(userId: unknown) {
    this.getUserId(userId);
    return this.conversationRepo
      .findAll({ filter: {}, sort: { updatedAt: -1 } })
      .limit(100);
  }

  public async getMessages(userId: unknown, roomId: unknown) {
    const conversation = await this.joinRoom(userId, roomId);
    const messages = await this.messageRepo
      .findAll({
        filter: { conversationId: conversation._id },
        sort: { createdAt: -1 },
      })
      .limit(50);
    return messages.reverse();
  }

  public async sendMessage(
    userId: unknown,
    roomId: unknown,
    rawContent: unknown,
  ) {
    const senderId = this.getUserId(userId);
    const conversationId = this.getRoomId(roomId);
    if (typeof rawContent !== "string") {
      throw new BadRequestException("message content is required");
    }
    const content = rawContent.trim();
    if (content.length === 0 || content.length > 4000) {
      throw new BadRequestException(
        "message content must be between 1 and 4000 characters",
      );
    }

    const conversation = await this.conversationRepo.findOne({
      filter: { _id: conversationId, members: senderId },
    });
    if (!conversation) {
      throw new NotFoundException("join the chat room before sending messages");
    }

    const message = await this.messageRepo.create({
      conversationId,
      senderId,
      content,
    });
    await this.conversationRepo.updateOne(
      { _id: conversationId },
      { $set: { lastMessageAt: message.createdAt ?? new Date() } },
    );
    return message;
  }
}

export const chatService = new ChatService();
