import { App, cert, initializeApp } from "firebase-admin";

import path from "path";
import fs from "fs";
import { getMessaging } from "firebase-admin/messaging";

export class NotificationService {
  private client: App;
  constructor() {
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
}

export const notificationService = new NotificationService();
