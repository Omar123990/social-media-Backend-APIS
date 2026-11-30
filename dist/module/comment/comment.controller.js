"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const success_response_1 = require("../../common/exceptions/success.response");
const token_service_1 = require("../../common/service/token.service");
const validation_service_1 = require("../../common/service/validation.service");
const comment_service_1 = require("./comment.service");
const comment_validation_1 = require("./comment.validation");
const router = (0, express_1.Router)();
const commentService = new comment_service_1.CommentService();
router.post("/post/:postId", token_service_1.auth, (0, validation_service_1.validation)(comment_validation_1.createCommentSchema), async (req, res) => {
    const data = await commentService.createComment(req.userId, req.params.postId, req.body.content);
    (0, success_response_1.successResponse)({
        res,
        message: "comment created successfully",
        statusCode: 201,
        data,
    });
});
router.get("/post/:postId", token_service_1.auth, async (req, res) => {
    const data = await commentService.getPostComments(req.params.postId);
    (0, success_response_1.successResponse)({ res, message: "comments fetched successfully", data });
});
router.get("/:commentId", token_service_1.auth, async (req, res) => {
    const data = await commentService.getCommentById(req.params.commentId);
    (0, success_response_1.successResponse)({ res, message: "comment fetched successfully", data });
});
router.put("/:commentId", token_service_1.auth, (0, validation_service_1.validation)(comment_validation_1.updateCommentSchema), async (req, res) => {
    const data = await commentService.updateComment(req.userId, req.params.commentId, req.body.content);
    (0, success_response_1.successResponse)({ res, message: "comment updated successfully", data });
});
router.delete("/:commentId", token_service_1.auth, async (req, res) => {
    const data = await commentService.deleteComment(req.userId, req.params.commentId);
    (0, success_response_1.successResponse)({ res, message: "comment deleted successfully", data });
});
exports.default = router;
