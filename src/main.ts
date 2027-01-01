import express from "express";
import cors from "cors";
import authRouter from "./module/auth/auth.controller";
import { globalErrorHandling } from "./common/utility/error";
import { env } from "./config/env.service";
import { databaseConnection } from "./database/database.connection";
import { redisService } from "./common/service/redis.service";
import userRouter from "./module/user/user.controller";
import followRouter from "./module/follow/follow.controller";
import frRouter from "./module/friend request/fr.controller";
import postRouter from "./module/post/post.controller";
import commentRouter from "./module/comment/comment.controller";
import notificationRouter from "./module/notification/notification.controller";
import chatRouter from "./module/chat/chat.controller";
import { s3Service } from "./common/service/cloud.service";
import { BadRequestException } from "./common/exceptions/error.exception";
import { notificationService } from "./common/service/notification.service";
import { createHandler } from "graphql-http/lib/use/express";
import { gqlSchema } from "./module/post/post.schema.gql";
import { Server } from "socket.io";
import { attachChatSocket } from "./socket/chat.gateway";
import {
  ChatClientEvents,
  ChatServerEvents,
  ChatSocketData,
} from "./socket/chat/chat.events";
export const app = express();

app.use(cors({ origin: "*" }));
app.use(express.json());
app.use("/auth", authRouter);
app.use("/user", userRouter);
app.use("/follow", followRouter);
app.use("/friend-request", frRouter);
app.use("/post", postRouter);
app.use("/comment", commentRouter);
app.use("/notification", notificationRouter);
app.use("/chat", chatRouter);
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});
app.post("/send-notification", async (req, res) => {
  let { token } = req.body;

  notificationService.sendNotification({
    token: token,
    notification: {
      title: "Test Notification",
      body: "This is a test notification",
    },
  });
  console.log("token", token);
});
databaseConnection();
redisService.connect();
app.use(globalErrorHandling);

app.all(
  "/graphql",
  createHandler({ schema: gqlSchema, context: (req) => ({ req }) }),
);

app.get("/*path", async (req: express.Request, res: express.Response) => {
  try {
    const pathParam = req.params.path;
    const pathParts = Array.isArray(pathParam) ? pathParam : [pathParam];
    const key = pathParts.filter(Boolean).join("/");

    const { Body, ContentType } = await s3Service.getAsset({ key });
    if (!Body || !("pipe" in Body)) {
      throw new Error("S3 asset returned an invalid response body");
    }

    res.setHeader("Content-Type", ContentType || "application/octet-stream");
    res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    Body.pipe(res);
  } catch (error) {
    throw new BadRequestException("Failed to retrieve asset from S3", error);
  }
});

const httpServer = app.listen(env.port, () => {
  console.log(`Server is running on port ${env.port}`);
});


const io = new Server<
  ChatClientEvents,
  ChatServerEvents,
  Record<string, never>,
  ChatSocketData
>(httpServer, {
  cors: { origin: "*" },
});
attachChatSocket(io);
