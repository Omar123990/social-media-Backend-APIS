"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NotificationModel = void 0;
const mongoose_1 = require("mongoose");
const notificationSchema = new mongoose_1.Schema({
    recipient_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    sender_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: "user",
        required: true,
    },
    type: {
        type: String,
        required: true,
    },
    target_id: {
        type: mongoose_1.Schema.Types.ObjectId,
        required: true,
    },
    is_read: {
        type: Boolean,
        required: true,
        default: false,
    },
}, { timestamps: true });
exports.NotificationModel = (0, mongoose_1.model)("Notification", notificationSchema);
