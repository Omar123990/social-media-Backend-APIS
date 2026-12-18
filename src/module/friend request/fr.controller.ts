import { Router } from "express";
import { Response } from "express";
import { auth } from "../../common/service/token.service";
import { IReq } from "../../common/types/req.type";
import { successResponse } from "../../common/exceptions/success.response";
import { friendRequestService } from "./fr.service";
const router = Router();

router.post("/:receiverId", auth, async (req: IReq, res: Response) => {
  const data = await friendRequestService.sendFriendRequest(
    req.userId as string,
    req.params.receiverId as string,
  );

  successResponse({ res, message: "Friend request sent successfully", data });
});

router.get("/get-requests", auth, async (req: IReq, res: Response) => {
  const data = await friendRequestService.getRequests(req.userId as string);
  successResponse({ res, message: "done", data });
});

router.put(
  "/accept-request/:requestId",
  auth,
  async (req: IReq, res: Response) => {
    let data = await friendRequestService.acceptRequest(
      req.userId as string,
      req.params.requestId as string,
    );
    successResponse({ res, message: "accepted", data });
  },
);
router.put(
  "/cancel-request/:requestId",
  auth,
  async (req: IReq, res: Response) => {
    let data = await friendRequestService.cancelRequest(
      req.userId as string,
      req.params.requestId as string,
    );
    successResponse({ res, message: "canceled", data });
  },
);
export default router;
