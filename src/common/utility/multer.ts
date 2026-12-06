import multer from "multer";

import { tmpdir } from "os";

export enum multerEnum {
  DiskStorage = "diskStorage",
  MemoryStorage = "memoryStorage",
}

type MulterOptions = NonNullable<Parameters<typeof multer>[0]>;

export const upload = ({
  storageKey = multerEnum.DiskStorage,
  limits,
  fileFilter,
}: {
  storageKey?: multerEnum;
  limits?: MulterOptions["limits"];
  fileFilter?: MulterOptions["fileFilter"];
}) => {
  const storage =
    storageKey == multerEnum.MemoryStorage
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: (req, file, cb) => {
            cb(null, tmpdir());
          },
          filename: (req, file, cb) => {
            let uniqueName = `${Date.now}-${file.originalname}`;
            cb(null, uniqueName);
          },
        });

  return multer({
    storage,
    ...(limits ? { limits } : {}),
    ...(fileFilter ? { fileFilter } : {}),
  });
};
