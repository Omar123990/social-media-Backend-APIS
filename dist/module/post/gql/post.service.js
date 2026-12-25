"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postGQLService = exports.PostService = void 0;
const error_exception_1 = require("../../../common/exceptions/error.exception");
const post_model_1 = require("../../../database/model/post.model");
class PostService {
    postModel;
    constructor() {
        this.postModel = post_model_1.PostModel;
    }
    async getOnePost(postId) {
        let postData = await this.postModel.findById(postId);
        if (!postData) {
            throw new error_exception_1.NotFoundException("post not found");
        }
        return postData;
    }
    async createPost(data) {
        let addPost = await this.postModel.create(data);
        if (!addPost) {
            throw new error_exception_1.BadRequestException("can't post");
        }
        return "post created successfully";
    }
}
exports.PostService = PostService;
exports.postGQLService = new PostService();
