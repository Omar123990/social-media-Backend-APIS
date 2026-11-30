"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updatePostSchema = exports.createPostSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const postContent = zod_1.default.string().trim().min(1);
exports.createPostSchema = {
    body: zod_1.default.object({
        content: postContent,
    }),
};
exports.updatePostSchema = exports.createPostSchema;
