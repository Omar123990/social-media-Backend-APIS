import z from "zod";

export const createChatRoomSchema = {
  body: z.object({
    name: z.string().trim().min(1).max(80),
  }),
};
