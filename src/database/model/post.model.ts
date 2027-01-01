import { model, Schema, Types } from "mongoose";
import {
  IPost,
  IReaction,
  PostPrivacyEnum,
  ReactionEnum,
} from "../../common/types/post.type";

const reactionSchema = new Schema<IReaction>(
  {
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    reaction: {
      type: Number,
      enum: [
        ReactionEnum.LIKE,
        ReactionEnum.LOVE,
        ReactionEnum.WOW,
        ReactionEnum.SAD,
        ReactionEnum.HATE,
      ],
      required: true,
    },
  },
  { timestamps: true },
);

const postSchema = new Schema<IPost>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    image: {
      type: String,
    },
    attachments: {
      type: [String],
      default: [],
    },
    mentions: {
      type: [{ type: Schema.Types.ObjectId, ref: "user" }],
      default: [],
    },
    tags: {
      type: [Types.ObjectId],
      default: [],
    },
    reactions: {
      type: [reactionSchema],
      default: [],
    },
    privacy: {
      type: Number,
      enum: [PostPrivacyEnum.ALL, PostPrivacyEnum.FRIENDS, PostPrivacyEnum.ME],
    },
    sharedBy: {
      type: [{ type: Schema.Types.ObjectId, ref: "user" }],
      default: [],
    },
    allowShare: {
      type: Boolean,
    },
    allowComment: {
      type: Boolean,
    },
    allowReactions: {
      type: Boolean,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "user",
    },
  },
  { timestamps: true },
);

export const PostModel = model<IPost>("Post", postSchema);
