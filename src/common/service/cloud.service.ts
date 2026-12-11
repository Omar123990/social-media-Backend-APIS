import {
  DeleteObjectCommand,
  GetObjectCommand,
  ObjectCannedACL,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { randomUUID } from "crypto";
import { createReadStream } from "fs";
import { extname } from "path";
import { env } from "../../config/env.service";
import { multerEnum } from "../utility/multer";
import { Upload } from "@aws-sdk/lib-storage";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export class S3Service {
  // async getAsset({ key }: { key: string }) {
  //   throw new Error("Method not implemented.");
  // }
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
  async uploadBigAsset({
    storageKey = multerEnum.MemoryStorage,
    Bucket = env.s3BucketName,
    path = "general",
    ACL = ObjectCannedACL.private,
    file,
    contentType,
    partSize = 5,
  }: {
    storageKey: multerEnum.MemoryStorage;
    Bucket?: string;
    path?: string;
    ACL?: ObjectCannedACL;
    file: Express.Multer.File;
    contentType?: string;
    partSize?: number;
  }) {
    const key = `${path}/${randomUUID()}${extname(file.originalname)}`;
    const uploadFile = new Upload({
      client: this.client,
      params: {
        Bucket,
        Key: key,
        ACL,
        Body:
          storageKey == multerEnum.MemoryStorage
            ? file.buffer
            : createReadStream(file.path),
        ContentType: contentType ?? file.mimetype,
      },
      partSize: partSize * 1024 * 1024,
    });
    uploadFile.on("httpUploadProgress", (progress) => {
      console.log(
        progress.loaded + " bytes uploaded out of " + progress.total + " bytes",
      );
    });
    await uploadFile.done();
    return key;
  }
  async getAsset({ key, Bucket }: { key: string; Bucket?: string }) {
    const command = new GetObjectCommand({
      Bucket: Bucket || env.s3BucketName,
      Key: key,
    });

    return this.client.send(command);
  }
  async deleteAsset({ key, Bucket }: { key: string; Bucket?: string }) {
    const command = new DeleteObjectCommand({
      Bucket: Bucket || env.s3BucketName,
      Key: key,
    });

    return this.client.send(command);
  }
  async createPresignedUrl({
    Bucket = env.s3BucketName,
    path = "general",
    contentType,
    expiresIn = 3600,
    originalName,
  }: {
    Bucket?: string;
    path?: string;
    contentType?: string;
    expiresIn?: number;
    originalName?: string;
  }) {
    const command = new PutObjectCommand({
      Bucket,
      Key: `${path}/${randomUUID()}${extname(originalName || "")}`,
      ContentType: contentType,
    });
    const url = await getSignedUrl(this.client, command, { expiresIn });
    return url;
  }
}

export const s3Service = new S3Service();
