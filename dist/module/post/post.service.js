"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostService = void 0;
const mongoose_1 = require("mongoose");
const error_exception_1 = require("../../common/exceptions/error.exception");
const post_model_1 = require("../../database/model/post.model");
const database_reposatory_1 = require("../../database/reposaiory/database.reposatory");
class PostService {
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
    getPostId(postId) {
        if (typeof postId !== "string" || !mongoose_1.Types.ObjectId.isValid(postId)) {
            throw new error_exception_1.BadRequestException("invalid post id");
        }
        return postId;
    }
    async createPost(userId, content) {
        const ownerId = this.getUserId(userId);
        let post = await this.postRepo.create({
            userId: ownerId,
            content,
        });
        if (!post) {
            throw new error_exception_1.BadRequestException("cannot create post");
        }
        return post;
    }
    async getAllPosts(userId) {
        const ownerId = this.getUserId(userId);
        let findAll = await this.postRepo.findAll({
            filter: { userId: ownerId },
            sort: { createdAt: -1 },
        });
        if (findAll.length < 0) {
            throw new error_exception_1.BadRequestException("there are no posts");
        }
        return findAll;
    }
    async getPostById(postId) {
        const validPostId = this.getPostId(postId);
        const post = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return post;
    }
    async updatePost(userId, postId, content) {
        const ownerId = this.getUserId(userId);
        const validPostId = this.getPostId(postId);
        const post = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        if (post.userId.toString() !== ownerId) {
            throw new error_exception_1.ForbiddenException("only the post owner can update it");
        }
        const result = await this.postRepo.updateOne({ _id: validPostId, userId: ownerId }, { $set: { content } });
        if (!result.matchedCount) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        const updatedPost = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!updatedPost) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return updatedPost;
    }
    async deletePost(userId, postId) {
        const ownerId = this.getUserId(userId);
        const validPostId = this.getPostId(postId);
        const post = await this.postRepo.findOne({
            filter: { _id: validPostId },
        });
        if (!post) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        if (post.userId.toString() !== ownerId) {
            throw new error_exception_1.ForbiddenException("only the post owner can delete it");
        }
        const result = await this.postRepo.deleteOne({
            _id: validPostId,
            userId: ownerId,
        });
        if (!result.deletedCount) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return { deletedPostId: validPostId };
    }
}
exports.PostService = PostService;
