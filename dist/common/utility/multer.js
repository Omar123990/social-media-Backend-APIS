"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = exports.multerEnum = void 0;
const multer_1 = __importDefault(require("multer"));
const os_1 = require("os");
var multerEnum;
(function (multerEnum) {
    multerEnum["DiskStorage"] = "diskStorage";
    multerEnum["MemoryStorage"] = "memoryStorage";
})(multerEnum || (exports.multerEnum = multerEnum = {}));
const upload = ({ storageKey = multerEnum.DiskStorage, limits, fileFilter, }) => {
    const storage = storageKey == multerEnum.MemoryStorage
        ? multer_1.default.memoryStorage()
        : multer_1.default.diskStorage({
            destination: (req, file, cb) => {
                cb(null, (0, os_1.tmpdir)());
            },
            filename: (req, file, cb) => {
                let uniqueName = `${Date.now}-${file.originalname}`;
                cb(null, uniqueName);
            },
        });
    return (0, multer_1.default)({
        storage,
        ...(limits ? { limits } : {}),
        ...(fileFilter ? { fileFilter } : {}),
    });
};
exports.upload = upload;
