import { model, Schema } from "mongoose";
import { IChatConversation } from "../../common/types/chat.type";

const chatConversationSchema = new Schema<IChatConversation>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    members: {
      type: [{ type: Schema.Types.ObjectId, ref: "user" }],
      default: [],
    },
    lastMessageAt: {
      type: Date,
    },
  },
  { timestamps: true },
);

chatConversationSchema.index({ updatedAt: -1 });

export const ChatConversationModel = model<IChatConversation>(
  "ChatConversation",
  chatConversationSchema,
);
