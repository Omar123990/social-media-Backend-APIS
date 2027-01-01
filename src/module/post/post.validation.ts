import z from "zod";
import { ReactionEnum } from "../../common/types/post.type";

const postContent = z.string().trim().min(1);

export const createPostSchema = {
  body: z.object({
    content: postContent,
  }),
};

export const updatePostSchema = createPostSchema;

export const reactToPostSchema = {
  body: z.object({
    reaction: z
      .union([
        z.literal(ReactionEnum.LIKE),
        z.literal(ReactionEnum.LOVE),
        z.literal(ReactionEnum.WOW),
        z.literal(ReactionEnum.SAD),
        z.literal(ReactionEnum.HATE),
      ])
      .optional(),
  }),
};
