import {
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { createReadStream } from "fs";
import { extname } from "path";
import { env } from "../../config/env.service";
import { multerEnum } from "../utility/multer";

export class S3Service {
  private client: S3Client;
  constructor() {
    this.client = new S3Client({
      region: env.region,
      credentials: {
        accessKeyId: env.s3AccessKey,
        secretAccessKey: env.s3SecretKey,
      },
    });
  }

  async uploadAsset({
    storageKey = multerEnum.MemoryStorage,
    Bucket = env.s3BucketName,
    path = "general",
    ACL = ObjectCannedACL.private,
    file,
    contentType,
  }: {
    storageKey: multerEnum;
    Bucket?: string;
    path?: string;
    ACL?: ObjectCannedACL;
    file: Express.Multer.File;
    contentType?: string;
  }) {
    const key = `${path}/${randomUUID()}${extname(file.originalname)}`;
    const command = new PutObjectCommand({
      Bucket,
      Key: key,
      ACL,
      Body:
        storageKey == multerEnum.MemoryStorage
          ? file.buffer
          : createReadStream(file.path),
      ContentType: contentType ?? file.mimetype,
    });
    await this.client.send(command);
    return key;
  }
}


export const s3Service = new S3Service()