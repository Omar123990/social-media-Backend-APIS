import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import multer from "multer";
import { BadRequestException } from "../../common/exceptions/error.exception";
import { successResponse } from "../../common/exceptions/success.response";
import { auth } from "../../common/service/token.service";
import { validation } from "../../common/service/validation.service";
import { PostService } from "./post.service";
import {
  createPostSchema,
  reactToPostSchema,
  updatePostSchema,
} from "./post.validation";
import { multerEnum, upload } from "../../common/utility/multer";

const router = Router();
const postService = new PostService();
const uploadPostImage = upload({
  storageKey: multerEnum.MemoryStorage,
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith("image/")) {
      callback(new BadRequestException("only image files are allowed"));
      return;
    }
    callback(null, true);
  },
}).single("image");

const handlePostImageUpload = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  uploadPostImage(req, res, (error) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError) {
      next(
        new BadRequestException(
          error.code === "LIMIT_FILE_SIZE"
            ? "image must be 5 MB or smaller"
            : error.message,
          error,
        ),
      );
      return;
    }
    next(error);
  });
};

router.post(
  "/",
  auth,
  handlePostImageUpload,
  validation(createPostSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.createPost(
      req.userId,
      req.body.content,
      req.file,
    );
    successResponse({
      res,
      message: "post created successfully",
      statusCode: 201,
      data,
    });
  },
);

router.get("/get-my-posts", auth, async (req: Request, res: Response): Promise<void> => {
  const data = await postService.getAllPosts(req.userId);
  successResponse({ res, message: "posts fetched successfully", data });
});

router.get(
  "/get-post-id/:id",
  auth,
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.getPostById(req.params.id as string);
    successResponse({ res, message: "post fetched successfully", data });
  },
);

router.post(
  "/:postId/reactions",
  auth,
  validation(reactToPostSchema),
  async (req: Request, res: Response): Promise<void> => {
    const data = await postService.reactToPost({
      postId: req.params.postId as string,
      userId: req.userId as string,
      reaction: req.body.reaction,
    });
    successResponse({ res, message: "post reaction updated", data });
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
