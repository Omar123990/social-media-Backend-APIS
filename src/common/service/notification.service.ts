import { App, cert, initializeApp } from "firebase-admin";

import path from "path";
import fs from "fs";
import { getMessaging } from "firebase-admin/messaging";
import { redisService, RedisService } from "./redis.service";

export class NotificationService {
  private client: App;
  private redisService: RedisService;
  constructor() {
    this.redisService = redisService;
    this.client = initializeApp({
      credential: cert(
        JSON.parse(
          fs.readFileSync(
            path.resolve(
              "./src/config/route-d14fa-firebase-adminsdk-fbsvc-7db8647310.json",
            ),
          ) as unknown as string,
        ),
      ),
    });
  }

  key(userId: string) {
    return `user:FCM:${userId}`;
  }

  async addFCM(userId: string, FCMToken: string) {
    return await this.redisService.set({
      key: this.key(userId),
      value: FCMToken,
      EX: 60 * 60 * 24 * 30, // 30 days
    });
  }

  async removeFCM(userId: string, FCMToken: string) {
    return await this.redisService.del({
      key: this.key(userId),
      value: FCMToken,
    });
  }

  async getFCM(userId: string) {
    return await this.redisService.get({
      key: this.key(userId),
    });
  }

  async removeFCMUser(userId: string) {
    return await this.redisService.del({
      key: this.key(userId),
    });
  }

  async sendNotification({
    token,
    notification,
  }: {
    token: string;
    notification: { title: string; body: string; imageUrl?: string };
  }) {
    return await getMessaging(this.client).send({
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

  async sendNotifications({
    token,
    notification,
  }: {
    token: string[];
    notification: { title: string; body: string; imageUrl?: string };
  }) {
    return await Promise.allSettled(
      token.map((token) => this.sendNotification({ token, notification })),
    );
  }
}

export const notificationService = new NotificationService();
