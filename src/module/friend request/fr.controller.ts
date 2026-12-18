import { Router } from "express";
import { Response } from "express";
import { auth } from "../../common/service/token.service";
import { IReq } from "../../common/types/req.type";
import { successResponse } from "../../common/exceptions/success.response";
import { friendRequestService } from "./fr.service";
const router = Router();

router.post(
  "/:receiverId",
  auth,
  async (req: IReq, res: Response) => {
    const data = await friendRequestService.sendFriendRequest(
      req.userId as string,
      req.params.receiverId as string,
    );

    successResponse({ res, message: "Friend request sent successfully", data });
  },
);
export default router;
