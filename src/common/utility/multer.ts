import multer from "multer";

enum multerEnum {
  DiskStorage = "diskStorage",
  MemoryStorage = "memoryStorage",
}

export const upload = ({
  storageKey = multerEnum.DiskStorage,
}: {
  storageKey?: multerEnum;
}) => {
  const storage =
    storageKey == multerEnum.MemoryStorage
      ? multer.memoryStorage()
      : multer.diskStorage({
          destination: (req, file, cb) => {
            cb(null, "uploads");
          },
          filename: (req, file, cb) => {
            let uniqueName = `${Date.now}-${file.originalname}`;
            cb(null, uniqueName);
          },
        });

  return multer({ storage });
};
