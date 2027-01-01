import { Types } from "mongoose";
import {
  Server,
  Socket,
} from "socket.io";
import {
  AppException,
  BadRequestException,
  ForbiddenException,
  UnauthorizedException,
} from "../common/exceptions/error.exception";
import { verifyToken } from "../common/service/token.service";
import { IChatMessage } from "../common/types/chat.type";
import { chatService } from "../module/chat/chat.service";
import {
  ChatClientEvents,
  ChatMessagePayload,
  ChatServerEvents,
  ChatSocketData,
  ChatSocketAck,
} from "./chat/chat.events";

type ChatServer = Server<
  ChatClientEvents,
  ChatServerEvents,
  Record<string, never>,
  ChatSocketData
>;
type ChatSocket = Socket<
  ChatClientEvents,
  ChatServerEvents,
  Record<string, never>,
  ChatSocketData
>;

const roomName = (roomId: string) => `chat:${roomId}`;

function sendFailure<T>(
  socket: ChatSocket,
  acknowledge: ((response: ChatSocketAck<T>) => void) | undefined,
  error: unknown,
) {
  let message = "chat request failed";
  if (error instanceof AppException) {
    message = error.message;
  } else {
    console.error("Socket chat operation failed:", error);
  }
  const response: ChatSocketAck<T> = { ok: false, error: message };
  if (typeof acknowledge === "function") {
    acknowledge(response);
  } else {
    socket.emit("chat:error", { error: message });
  }
}

function sendSuccess<T>(
  acknowledge: ((response: ChatSocketAck<T>) => void) | undefined,
  data: T,
) {
  if (typeof acknowledge === "function") {
    acknowledge({ ok: true, data });
  }
}

function serializeMessage(message: IChatMessage): ChatMessagePayload {
  if (!message._id) {
    throw new Error("persisted chat message is missing its id");
  }
  return {
    id: message._id.toString(),
    roomId: message.conversationId.toString(),
    senderId: message.senderId.toString(),
    content: message.content,
    ...(message.createdAt && {
      createdAt: message.createdAt.toISOString(),
    }),
  };
}

export function attachChatSocket(io: ChatServer) {
  io.use((socket, next) => {
    const authToken = socket.handshake.auth?.token;
    const authorization = socket.handshake.headers.authorization;
    const providedToken =
      typeof authToken === "string"
        ? authToken
        : typeof authorization === "string"
          ? authorization
          : undefined;
    const token = providedToken?.startsWith("Bearer ")
      ? providedToken.slice("Bearer ".length)
      : providedToken;

    try {
      const decoded = verifyToken(token);
      if (typeof decoded.id !== "string" || !Types.ObjectId.isValid(decoded.id)) {
        throw new UnauthorizedException("invalid socket token");
      }
      socket.data.userId = decoded.id;
      next();
    } catch {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("chat:join", async (payload, acknowledge) => {
      try {
        const conversation = await chatService.joinRoom(
          socket.data.userId,
          payload?.roomId,
        );
        const id = conversation._id.toString();
        await socket.join(roomName(id));
        sendSuccess(acknowledge, { roomId: id, name: conversation.name });
      } catch (error) {
        sendFailure(socket, acknowledge, error);
      }
    });

    socket.on("chat:leave", async (payload, acknowledge) => {
      try {
        if (
          typeof payload?.roomId !== "string" ||
          !Types.ObjectId.isValid(payload.roomId)
        ) {
          throw new BadRequestException("invalid chat room id");
        }
        const id = new Types.ObjectId(payload.roomId).toString();
        await socket.leave(roomName(id));
        sendSuccess(acknowledge, { roomId: id });
      } catch (error) {
        sendFailure(socket, acknowledge, error);
      }
    });

    socket.on("chat:send", async (payload, acknowledge) => {
      try {
        if (
          typeof payload?.roomId !== "string" ||
          !Types.ObjectId.isValid(payload.roomId)
        ) {
          throw new BadRequestException("invalid chat room id");
        }
        const id = new Types.ObjectId(payload.roomId).toString();
        if (!socket.rooms.has(roomName(id))) {
          throw new ForbiddenException("join the chat room before sending messages");
        }
        const message = await chatService.sendMessage(
          socket.data.userId,
          id,
          payload.content,
        );
        const data = serializeMessage(message);
        io.to(roomName(id)).emit("chat:message", data);
        sendSuccess(acknowledge, data);
      } catch (error) {
        sendFailure(socket, acknowledge, error);
      }
    });
  });
}
