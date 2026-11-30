"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.upload = void 0;
const multer_1 = __importDefault(require("multer"));
var multerEnum;
(function (multerEnum) {
    multerEnum["DiskStorage"] = "diskStorage";
    multerEnum["MemoryStorage"] = "memoryStorage";
})(multerEnum || (multerEnum = {}));
const upload = ({ storageKey = multerEnum.DiskStorage, }) => {
    const storage = storageKey == multerEnum.MemoryStorage
        ? multer_1.default.memoryStorage()
        : multer_1.default.diskStorage({
            destination: (req, file, cb) => {
                cb(null, "uploads");
            },
            filename: (req, file, cb) => {
                let uniqueName = `${Date.now}-${file.originalname}`;
                cb(null, uniqueName);
            },
        });
    return (0, multer_1.default)({ storage });
};
exports.upload = upload;
