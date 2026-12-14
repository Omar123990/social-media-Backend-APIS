"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.s3Service = exports.S3Service = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const crypto_1 = require("crypto");
const fs_1 = require("fs");
const path_1 = require("path");
const env_service_1 = require("../../config/env.service");
const multer_1 = require("../utility/multer");
const lib_storage_1 = require("@aws-sdk/lib-storage");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
class S3Service {
    // async getAsset({ key }: { key: string }) {
    //   throw new Error("Method not implemented.");
    // }
    client;
    constructor() {
        this.client = new client_s3_1.S3Client({
            region: env_service_1.env.region,
            credentials: {
                accessKeyId: env_service_1.env.s3AccessKey,
                secretAccessKey: env_service_1.env.s3SecretKey,
            },
        });
    }
    async uploadAsset({ storageKey = multer_1.multerEnum.MemoryStorage, Bucket = env_service_1.env.s3BucketName, path = "general", ACL = client_s3_1.ObjectCannedACL.private, file, contentType, }) {
        const key = `${path}/${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(file.originalname)}`;
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: key,
            ACL,
            Body: storageKey == multer_1.multerEnum.MemoryStorage
                ? file.buffer
                : (0, fs_1.createReadStream)(file.path),
            ContentType: contentType ?? file.mimetype,
        });
        await this.client.send(command);
        return key;
    }
    async uploadBigAsset({ storageKey = multer_1.multerEnum.MemoryStorage, Bucket = env_service_1.env.s3BucketName, path = "general", ACL = client_s3_1.ObjectCannedACL.private, file, contentType, partSize = 5, }) {
        const key = `${path}/${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(file.originalname)}`;
        const uploadFile = new lib_storage_1.Upload({
            client: this.client,
            params: {
                Bucket,
                Key: key,
                ACL,
                Body: storageKey == multer_1.multerEnum.MemoryStorage
                    ? file.buffer
                    : (0, fs_1.createReadStream)(file.path),
                ContentType: contentType ?? file.mimetype,
            },
            partSize: partSize * 1024 * 1024,
        });
        uploadFile.on("httpUploadProgress", (progress) => {
            console.log(progress.loaded + " bytes uploaded out of " + progress.total + " bytes");
        });
        await uploadFile.done();
        return key;
    }
    async getAsset({ key, Bucket }) {
        const command = new client_s3_1.GetObjectCommand({
            Bucket: Bucket || env_service_1.env.s3BucketName,
            Key: key,
        });
        return this.client.send(command);
    }
    async deleteAsset({ key, Bucket }) {
        const command = new client_s3_1.DeleteObjectCommand({
            Bucket: Bucket || env_service_1.env.s3BucketName,
            Key: key,
        });
        return this.client.send(command);
    }
    async createPresignedUrl({ Bucket = env_service_1.env.s3BucketName, path = "general", contentType, expiresIn = 3600, originalName, }) {
        const command = new client_s3_1.PutObjectCommand({
            Bucket,
            Key: `${path}/${(0, crypto_1.randomUUID)()}${(0, path_1.extname)(originalName || "")}`,
            ContentType: contentType,
        });
        const url = await (0, s3_request_presigner_1.getSignedUrl)(this.client, command, { expiresIn });
        return url;
    }
}
exports.S3Service = S3Service;
exports.s3Service = new S3Service();
