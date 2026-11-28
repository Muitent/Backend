import {
  type NextFunction,
  Router,
  type Request,
  type Response,
} from "express";
import { originalFileName, upload } from "../middleware/upload.ts";
import { getDb } from "../../config/db.ts";
import { rm, unlink } from "node:fs/promises";
import { ObjectId } from "mongodb";
import path from "node:path";
import {
  deleteFile,
  getFileAndFolder,
  updateFileName,
  uploadFile,
  uploadFolderFile,
} from "../controller/file.controller.ts";
import { requireAuth } from "../middleware/requireAuth.ts";
const __dirname = import.meta.dirname;

const router = Router();
// Making folder

router.post("/upload/file", requireAuth, upload.single("file"), uploadFile);

router.post(
  "/upload/*folderName/file",
  upload.single("file"),
  uploadFolderFile,
);
router.get("/", getFileAndFolder);
router.put("/update/:updateId", updateFileName);
router.delete("/:deleteId", deleteFile);

export default router;
