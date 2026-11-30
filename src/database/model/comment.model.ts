import { model, Schema } from "mongoose";
import { IComment } from "../../common/types/comment.type";

const commentSchema = new Schema<IComment>(
  {
    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
      required: true,
    },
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
  },
  { timestamps: true },
);

commentSchema.index({ postId: 1, createdAt: 1 });

export const CommentModel = model<IComment>("Comment", commentSchema);
