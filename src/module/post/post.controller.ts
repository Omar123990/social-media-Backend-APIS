import { Router, type Request, type Response } from "express";
import { successResponse } from "../../common/exceptions/success.response";
import { auth } from "../../common/service/token.service";
import { validation } from "../../common/service/validation.service";
import { PostService } from "./post.service";
import { createPostSchema, updatePostSchema } from "./post.validation";

const router = Router();
const postService = new PostService();

router.post(
  "/",
  auth,
  validation(createPostSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.createPost(req.userId, req.body.content);
    successResponse({
      res,
      message: "post created successfully",
      statusCode: 201,
      data,
    });
  },
);

router.get("/", auth, async (req: Request, res: Response): Promise<void> => {
  const data = await postService.getAllPosts(req.userId);
  successResponse({ res, message: "posts fetched successfully", data });
});

router.get(
  "/:postId",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.getPostById(req.params.postId);
    successResponse({ res, message: "post fetched successfully", data });
  },
);

router.put(
  "/:postId",
  auth,
  validation(updatePostSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.updatePost(
      req.userId,
      req.params.postId,
      req.body.content,
    );
    successResponse({ res, message: "post updated successfully", data });
  },
);

router.delete(
  "/:postId",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.deletePost(req.userId, req.params.postId);
    successResponse({ res, message: "post deleted successfully", data });
  },
);

export default router;
