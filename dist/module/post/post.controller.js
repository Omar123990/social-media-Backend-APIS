"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const success_response_1 = require("../../common/exceptions/success.response");
const token_service_1 = require("../../common/service/token.service");
const validation_service_1 = require("../../common/service/validation.service");
const post_service_1 = require("./post.service");
const post_validation_1 = require("./post.validation");
const router = (0, express_1.Router)();
const postService = new post_service_1.PostService();
router.post("/", token_service_1.auth, (0, validation_service_1.validation)(post_validation_1.createPostSchema), async (req, res) => {
    const data = await postService.createPost(req.userId, req.body.content);
    (0, success_response_1.successResponse)({
        res,
        message: "post created successfully",
        statusCode: 201,
        data,
    });
});
router.get("/", token_service_1.auth, async (req, res) => {
    const data = await postService.getAllPosts(req.userId);
    (0, success_response_1.successResponse)({ res, message: "posts fetched successfully", data });
});
router.get("/:postId", token_service_1.auth, async (req, res) => {
    const data = await postService.getPostById(req.params.postId);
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
