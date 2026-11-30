import z from "zod";

const postContent = z.string().trim().min(1);

export const createPostSchema = {
  body: z.object({
    content: postContent,
  }),
};

export const updatePostSchema = createPostSchema;
