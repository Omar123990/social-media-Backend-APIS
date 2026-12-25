"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.postResolverInstance = void 0;
const error_exception_1 = require("../../../common/exceptions/error.exception");
const token_service_1 = require("../../../common/service/token.service");
const post_service_1 = require("./post.service");
class PostResolver {
    constructor() { }
    async getAllPostsResolve(parent, args) {
        let { postId } = args;
        let data = await post_service_1.postGQLService.getOnePost(postId);
        return data;
    }
    async createPost(parent, args, ctx) {
        const authorization = ctx?.req?.headers?.authorization;
        const [scheme, token] = typeof authorization === "string"
            ? authorization.trim().split(/\s+/, 2)
            : [];
        if (scheme !== "Bearer" || !token) {
            throw new error_exception_1.UnauthorizedException("Bearer token required");
        }
        const decodedData = (0, token_service_1.verifyToken)(token);
        if (typeof decodedData.id !== "string") {
            throw new error_exception_1.UnauthorizedException("Invalid token");
        }
        return post_service_1.postGQLService.createPost({
            content: args.content,
            userId: decodedData.id,
            privacy: args.privacy,
            allowShare: args.allowShare,
        });
    }
}
exports.postResolverInstance = new PostResolver();
