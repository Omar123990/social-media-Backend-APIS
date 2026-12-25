"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PostModel = void 0;
const mongoose_1 = require("mongoose");
const post_type_1 = require("../../common/types/post.type");
const reactionSchema = new mongoose_1.Schema({
    createdBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    reaction: {
        type: Number,
        enum: [
            post_type_1.ReactionEnum.LIKE,
            post_type_1.ReactionEnum.LOVE,
            post_type_1.ReactionEnum.WOW,
            post_type_1.ReactionEnum.SAD,
            post_type_1.ReactionEnum.HATE,
        ],
        required: true,
    },
}, { timestamps: true });
const postSchema = new mongoose_1.Schema({
    userId: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    content: {
        type: String,
        required: true,
        trim: true,
    },
    image: {
        type: String,
    },
    attachments: {
        type: [String],
        default: [],
    },
    mentions: {
        type: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "user" }],
        default: [],
    },
    tags: {
        type: [mongoose_1.Types.ObjectId],
        default: [],
    },
    reactions: {
        type: [reactionSchema],
        default: [],
    },
    privacy: {
        type: Number,
        enum: [post_type_1.PostPrivacyEnum.ALL, post_type_1.PostPrivacyEnum.FRIENDS, post_type_1.PostPrivacyEnum.ME],
    },
    sharedBy: {
        type: [{ type: mongoose_1.Schema.Types.ObjectId, ref: "user" }],
        default: [],
    },
    allowShare: {
        type: Boolean,
    },
    allowComment: {
        type: Boolean,
    },
    allowReactions: {
        type: Boolean,
    },
    isDeleted: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });
exports.PostModel = (0, mongoose_1.model)("Post", postSchema);
