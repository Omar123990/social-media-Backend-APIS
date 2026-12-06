import { model, Schema } from "mongoose";
import { IPost } from "../../common/types/post.type";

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
  },
  { timestamps: true },
);

export const PostModel = model<IPost>("Post", postSchema);
