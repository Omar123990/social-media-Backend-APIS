import z from "zod";

const commentContent = z.string().trim().min(1);

export const createCommentSchema = {
  body: z.object({
    content: commentContent,
  }),
};

export const updateCommentSchema = createCommentSchema;
