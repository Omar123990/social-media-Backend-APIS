"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const error_exception_1 = require("../../common/exceptions/error.exception");
const success_response_1 = require("../../common/exceptions/success.response");
const token_service_1 = require("../../common/service/token.service");
const validation_service_1 = require("../../common/service/validation.service");
const post_service_1 = require("./post.service");
const post_validation_1 = require("./post.validation");
const multer_2 = require("../../common/utility/multer");
const router = (0, express_1.Router)();
const postService = new post_service_1.PostService();
const uploadPostImage = (0, multer_2.upload)({
    storageKey: multer_2.multerEnum.MemoryStorage,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    fileFilter: (_req, file, callback) => {
        if (!file.mimetype.startsWith("image/")) {
            callback(new error_exception_1.BadRequestException("only image files are allowed"));
            return;
        }
        callback(null, true);
    },
}).single("image");
const handlePostImageUpload = (req, res, next) => {
    uploadPostImage(req, res, (error) => {
        if (!error) {
            next();
            return;
        }
        if (error instanceof multer_1.default.MulterError) {
            next(new error_exception_1.BadRequestException(error.code === "LIMIT_FILE_SIZE"
                ? "image must be 5 MB or smaller"
                : error.message, error));
            return;
        }
        next(error);
    });
};
router.post("/", token_service_1.auth, handlePostImageUpload, (0, validation_service_1.validation)(post_validation_1.createPostSchema), async (req, res) => {
    const data = await postService.createPost(req.userId, req.body.content, req.file);
    (0, success_response_1.successResponse)({
        res,
        message: "post created successfully",
        statusCode: 201,
        data,
    });
});
router.get("/get-my-posts", token_service_1.auth, async (req, res) => {
    const data = await postService.getAllPosts(req.userId);
    (0, success_response_1.successResponse)({ res, message: "posts fetched successfully", data });
});
router.get("/get-post-id/:id", token_service_1.auth, async (req, res) => {
    const data = await postService.getPostById(req.params.id);
    (0, success_response_1.successResponse)({ res, message: "post fetched successfully", data });
});
router.put("/:postId", token_service_1.auth, (0, validation_service_1.validation)(post_validation_1.updatePostSchema), async (req, res) => {
    const data = await postService.updatePost(req.userId, req.params.postId, req.body.content);
    (0, success_response_1.successResponse)({ res, message: "post updated successfully", data });
});
router.delete("/:postId", token_service_1.auth, async (req, res) => {
    const data = await postService.deletePost(req.userId, req.params.postId);
    (0, success_response_1.successResponse)({ res, message: "post deleted successfully", data });
});
exports.default = router;
