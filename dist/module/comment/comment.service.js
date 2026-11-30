"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommentService = void 0;
const mongoose_1 = require("mongoose");
const error_exception_1 = require("../../common/exceptions/error.exception");
const comment_model_1 = require("../../database/model/comment.model");
const post_model_1 = require("../../database/model/post.model");
const database_reposatory_1 = require("../../database/reposaiory/database.reposatory");
class CommentService {
    commentRepo = new database_reposatory_1.DatabaseRepository(comment_model_1.CommentModel);
    postRepo = new database_reposatory_1.DatabaseRepository(post_model_1.PostModel);
    getUserId(userId) {
        if (!userId) {
            throw new error_exception_1.UnauthorizedException("authentication required");
        }
        if (!mongoose_1.Types.ObjectId.isValid(userId)) {
            throw new error_exception_1.BadRequestException("invalid user id");
        }
        return userId;
    }
    getObjectId(id, label) {
        if (typeof id !== "string" || !mongoose_1.Types.ObjectId.isValid(id)) {
            throw new error_exception_1.BadRequestException(`invalid ${label} id`);
        }
        return id;
    }
    async createComment(userId, postId, content) {
        const ownerId = this.getUserId(userId);
        const validPostId = this.getObjectId(postId, "post");
        const post = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return this.commentRepo.create({
            postId: validPostId,
            userId: ownerId,
            content,
        });
    }
    async getPostComments(postId) {
        const validPostId = this.getObjectId(postId, "post");
        const post = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return this.commentRepo.findAll({
            filter: { postId: validPostId },
            sort: { createdAt: 1 },
        });
    }
    async getCommentById(commentId) {
        const validCommentId = this.getObjectId(commentId, "comment");
        const comment = await this.commentRepo.findOne({
            filter: { _id: validCommentId },
        });
        if (!comment) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        return comment;
    }
    async updateComment(userId, commentId, content) {
        const ownerId = this.getUserId(userId);
        const validCommentId = this.getObjectId(commentId, "comment");
        const comment = await this.commentRepo.findOne({
            filter: { _id: validCommentId },
        });
        if (!comment) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        if (comment.userId.toString() !== ownerId) {
            throw new error_exception_1.ForbiddenException("only the comment owner can update it");
        }
        const result = await this.commentRepo.updateOne({ _id: validCommentId, userId: ownerId }, { $set: { content } });
        if (!result.matchedCount) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        const updatedComment = await this.commentRepo.findOne({
            filter: { _id: validCommentId },
        });
        if (!updatedComment) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        return updatedComment;
    }
    async deleteComment(userId, commentId) {
        const requesterId = this.getUserId(userId);
        const validCommentId = this.getObjectId(commentId, "comment");
        const comment = await this.commentRepo.findOne({
            filter: { _id: validCommentId },
        });
        if (!comment) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        const isCommentOwner = comment.userId.toString() === requesterId;
        let result;
        if (!isCommentOwner) {
            const post = await this.postRepo.findOne({
                filter: { _id: comment.postId },
            });
            if (!post) {
                throw new error_exception_1.NotFoundException("post not found");
            }
            if (post.userId.toString() !== requesterId) {
                throw new error_exception_1.ForbiddenException("only the comment owner or post owner can delete it");
            }
            result = await this.commentRepo.deleteOne({
                _id: validCommentId,
                postId: comment.postId,
            });
        }
        else {
            result = await this.commentRepo.deleteOne({
                _id: validCommentId,
                userId: requesterId,
            });
        }
        if (!result.deletedCount) {
            throw new error_exception_1.NotFoundException("comment not found");
        }
        return { deletedCommentId: validCommentId };
    }
}
exports.CommentService = CommentService;
