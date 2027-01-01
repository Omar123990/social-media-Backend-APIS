import { model, Schema } from "mongoose";
import { IChatMessage } from "../../common/types/chat.type";

const chatMessageSchema = new Schema<IChatMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: "ChatConversation",
      required: true,
      index: true,
    },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
  },
  { timestamps: true },
);

chatMessageSchema.index({ conversationId: 1, createdAt: -1 });

export const ChatMessageModel = model<IChatMessage>(
  "ChatMessage",
  chatMessageSchema,
);
