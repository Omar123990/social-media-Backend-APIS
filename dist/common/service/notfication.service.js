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
class NotificationService {
    client;
    constructor() {
        this.client = (0, firebase_admin_1.initializeApp)({
            credential: (0, firebase_admin_1.cert)(JSON.parse(fs_1.default.readFileSync(path_1.default.resolve("./src/config/route-d14fa-firebase-adminsdk-fbsvc-7db8647310.json")))),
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
}
exports.NotificationService = NotificationService;
exports.notificationService = new NotificationService();
