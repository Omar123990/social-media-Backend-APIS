"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const auth_controller_1 = __importDefault(require("./module/auth/auth.controller"));
const error_1 = require("./common/utility/error");
const env_service_1 = require("./config/env.service");
const database_connection_1 = require("./database/database.connection");
const redis_service_1 = require("./common/service/redis.service");
const user_controller_1 = __importDefault(require("./module/user/user.controller"));
const follow_controller_1 = __importDefault(require("./module/follow/follow.controller"));
const fr_controller_1 = __importDefault(require("./module/friend request/fr.controller"));
const post_controller_1 = __importDefault(require("./module/post/post.controller"));
const comment_controller_1 = __importDefault(require("./module/comment/comment.controller"));
const cloud_service_1 = require("./common/service/cloud.service");
const error_exception_1 = require("./common/exceptions/error.exception");
const notification_service_1 = require("./common/service/notification.service");
const express_2 = require("graphql-http/lib/use/express");
const post_schema_gql_1 = require("./module/post/post.schema.gql");
const socket_io_1 = require("socket.io");
exports.app = (0, express_1.default)();
exports.app.use((0, cors_1.default)({ origin: "*" }));
exports.app.use(express_1.default.json());
exports.app.use("/auth", auth_controller_1.default);
exports.app.use("/user", user_controller_1.default);
exports.app.use("/follow", follow_controller_1.default);
exports.app.use("/friend-request", fr_controller_1.default);
exports.app.use("/post", post_controller_1.default);
exports.app.use("/comment", comment_controller_1.default);
exports.app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
});
exports.app.post("/send-notification", async (req, res) => {
    let { token } = req.body;
    notification_service_1.notificationService.sendNotification({
        token: token,
        notification: {
            title: "Test Notification",
            body: "This is a test notification",
        },
    });
    console.log("token", token);
});
(0, database_connection_1.databaseConnection)();
redis_service_1.redisService.connect();
exports.app.use(error_1.globalErrorHandling);
exports.app.all("/graphql", (0, express_2.createHandler)({ schema: post_schema_gql_1.gqlSchema, context: (req) => ({ req }) }));
exports.app.get("/*path", async (req, res) => {
    try {
        const pathParam = req.params.path;
        const pathParts = Array.isArray(pathParam) ? pathParam : [pathParam];
        const key = pathParts.filter(Boolean).join("/");
        const { Body, ContentType } = await cloud_service_1.s3Service.getAsset({ key });
        if (!Body || !("pipe" in Body)) {
            throw new Error("S3 asset returned an invalid response body");
        }
        res.setHeader("Content-Type", ContentType || "application/octet-stream");
        res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
        Body.pipe(res);
    }
    catch (error) {
        throw new error_exception_1.BadRequestException("Failed to retrieve asset from S3", error);
    }
});
const httpServer = exports.app.listen(env_service_1.env.port, () => {
    console.log(`Server is running on port ${env_service_1.env.port}`);
});
/**
 * socket.emit
 * io.emit
 * socket.broadcast
 * socket.to("socket id")
 */
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: "*"
    }
});
io.on("connection", (socket) => {
    // bta3 el backend
    console.log(socket.id);
    socket.on("newProduct", (data) => {
        let { name } = data;
        console.log(data);
        socket.broadcast.emit("newProductAdded", `new product is added by ${name}`);
        socket.emit("productAdded", "product added successfully");
    });
    socket.on("test", (data) => {
        console.log(data);
    });
});
