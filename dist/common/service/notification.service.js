"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const firebase_admin_1 = require("firebase-admin");
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const messaging_1 = require("firebase-admin/messaging");
const redis_service_1 = require("./redis.service");
class NotificationService {
    client;
    redisService;
    constructor() {
        this.redisService = redis_service_1.redisService;
        this.client = (0, firebase_admin_1.initializeApp)({
            credential: (0, firebase_admin_1.cert)(JSON.parse(fs_1.default.readFileSync(path_1.default.resolve("./src/config/route-d14fa-firebase-adminsdk-fbsvc-7db8647310.json")))),
        });
    }
    key(userId) {
        return `user:FCM:${userId}`;
    }
    async addFCM(userId, FCMToken) {
        return await this.redisService.set({
            key: this.key(userId),
            value: FCMToken,
            EX: 60 * 60 * 24 * 30, // 30 days
        });
    }
    async removeFCM(userId, FCMToken) {
        return await this.redisService.del({
            key: this.key(userId),
            value: FCMToken,
        });
    }
    async getFCM(userId) {
        return await this.redisService.get({
            key: this.key(userId),
        });
    }
    async removeFCMUser(userId) {
        return await this.redisService.del({
            key: this.key(userId),
        });
    }
    async sendNotification({ token, notification, }) {
        return await (0, messaging_1.getMessaging)(this.client).send({
            token: token,
            notification: {
                title: notification.title,
                body: notification.body,
                ...(notification.imageUrl !== undefined && {
                    imageUrl: notification.imageUrl,
                }),
            },
        });
    }
    async sendNotifications({ token, notification, }) {
        return await Promise.allSettled(token.map((token) => this.sendNotification({ token, notification })));
    }
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
