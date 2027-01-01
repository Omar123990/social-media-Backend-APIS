import { Router, type Request, type Response } from "express";
import { successResponse } from "../../common/exceptions/success.response";
import { auth } from "../../common/service/token.service";
import { validation } from "../../common/service/validation.service";
import { CommentService } from "./comment.service";
import {
  createCommentSchema,
  updateCommentSchema,
} from "./comment.validation";

const router = Router();
const commentService = new CommentService();

router.post(
  "/post/:postId",
  auth,
  validation(createCommentSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.createComment(
      req.userId,
      req.params.postId,
      req.body.content,
    );
    successResponse({
      res,
      message: "comment created successfully",
      statusCode: 201,
      data,
    });
  },
);

router.post(
  "/:commentId/replies",
  auth,
  validation(createCommentSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.createReply(
      req.userId,
      req.params.commentId,
      req.body.content,
    );
    successResponse({
      res,
      message: "reply created successfully",
      statusCode: 201,
      data,
    });
  },
);

router.get(
  "/post/:postId",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.getPostComments(req.params.postId);
    successResponse({ res, message: "comments fetched successfully", data });
  },
);

router.get(
  "/:commentId",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.getCommentById(req.params.commentId);
    successResponse({ res, message: "comment fetched successfully", data });
  },
);

router.put(
  "/:commentId",
  auth,
  validation(updateCommentSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.updateComment(
      req.userId,
      req.params.commentId,
      req.body.content,
    );
    successResponse({ res, message: "comment updated successfully", data });
  },
);

router.delete(
  "/:commentId",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await commentService.deleteComment(
      req.userId,
      req.params.commentId,
    );
    successResponse({ res, message: "comment deleted successfully", data });
  },
);

export default router;
