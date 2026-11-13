import multer from "multer";
import path from "node:path";
import { mkdirSync } from "node:fs";
import { randomUUIDv7 } from "node:crypto";
import { config } from "../../config/config.ts";

export const storageDir = path.resolve(process.cwd(), "storage");
export let originalFileName: string;
let extension: string;
mkdirSync(storageDir, { recursive: true });

const allowedTypes: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".txt": "text/plain",
};
const diskStorage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, storageDir);
  },
  filename: (_req, file, callback) => {
    extension = path.extname(file.originalname).toLocaleLowerCase();
    originalFileName = randomUUIDv7() + extension;
    callback(null, originalFileName);
  },
});
export const upload = multer({
  storage: diskStorage,
  limits: { fileSize: config.fileSizes, files: 1, fields: 0, parts: 1 },
  fileFilter: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLocaleLowerCase();
    const expectedMimeType = allowedTypes[extension];
    if (!expectedMimeType || file.mimetype !== expectedMimeType) {
      callback(new Error("Unsupportable file format"));
      return;
    }
    callback(null, true);
  },
});

/**@
 *
 * randomUUID() generates an unpredictable internal filename.
 * diskStorage() tells Multer to save uploaded bytes on disk.
 * destination determines the storage folder.
 * filename avoids using the original filename as the actual disk filename.
 * fileSize limits each file to 10 MiB.
 * files: 1 limits each request to one file.
 * fileFilter checks the extension and declared MIME type.
 */
