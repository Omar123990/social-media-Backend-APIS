"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateCommentSchema = exports.createCommentSchema = void 0;
const zod_1 = __importDefault(require("zod"));
const commentContent = zod_1.default.string().trim().min(1);
exports.createCommentSchema = {
    body: zod_1.default.object({
        content: commentContent,
    }),
};
exports.updateCommentSchema = exports.createCommentSchema;
