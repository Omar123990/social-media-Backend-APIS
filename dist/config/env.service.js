"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
dotenv_1.default.config({ path: path_1.default.resolve(`./.env.${process.env.NODE_ENV}`) });
const port = process.env.PORT;
const databaseUrl = process.env.DATABASE_URL;
const salt = process.env.SALT;
const userTokenKey = process.env.USER_TOKEN_KEY;
const adminTokenKey = process.env.ADMIN_TOKEN_KEY;
const userRefreshTokenKey = process.env.USER_REFRESH_TOKEN_KEY;
const adminRefreshTokenKey = process.env.ADMIN_REFRESH_TOKEN_KEY;
const userAud = process.env.USER_AUD;
const adminAud = process.env.ADMIN_AUD;
const emailService = process.env.EMAIL_SERVICE;
const emailPassword = process.env.EMAIL_PASSWORD;
const redisUrl = process.env.REDIS_URL;
const mood = process.env.MOOD;
const google = process.env.GOOGLE_CLIENT_ID;
const s3AccessKey = process.env.S3_ACCESS_KEY;
const s3SecretKey = process.env.S3_SECRET_ACCESS;
const s3BucketName = process.env.S3_BUCKETNAME;
const region = process.env.REGION;
exports.env = {
    port,
    databaseUrl,
    salt,
    userTokenKey,
    adminTokenKey,
    userRefreshTokenKey,
    adminRefreshTokenKey,
    userAud,
    adminAud,
    mood,
    emailService,
    emailPassword,
    redisUrl,
    google,
    s3AccessKey,
    s3SecretKey,
    s3BucketName,
    region,
};
