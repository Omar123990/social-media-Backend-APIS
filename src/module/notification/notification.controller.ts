import { Router, type Request, type Response } from "express";
import { successResponse } from "../../common/exceptions/success.response";
import { auth } from "../../common/service/token.service";
import { notificationCenter } from "./notification.service";

const router = Router();

router.get(
  "/",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await notificationCenter.getForUser(req.userId as string);
    successResponse({ res, message: "notifications fetched successfully", data });
  },
);

router.patch(
  "/:notificationId/read",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await notificationCenter.markRead(
      req.userId as string,
      req.params.notificationId,
    );
    successResponse({ res, message: "notification marked as read", data });
  },
);

export default router;
