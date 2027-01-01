import { Router, type Request, type Response } from "express";
import { successResponse } from "../../common/exceptions/success.response";
import { auth } from "../../common/service/token.service";
import { validation } from "../../common/service/validation.service";
import { chatService } from "./chat.service";
import { createChatRoomSchema } from "./chat.validation";

const router = Router();

router.post(
  "/rooms",
  auth,
  validation(createChatRoomSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await chatService.createRoom(req.userId, req.body.name);
    successResponse({
      res,
      message: "chat room created successfully",
      statusCode: 201,
      data,
    });
  },
);

router.get(
  "/rooms",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await chatService.getRooms(req.userId);
    successResponse({ res, message: "chat rooms fetched successfully", data });
  },
);

router.get(
  "/rooms/:roomId/messages",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await chatService.getMessages(req.userId, req.params.roomId);
    successResponse({ res, message: "chat messages fetched successfully", data });
  },
);

export default router;
