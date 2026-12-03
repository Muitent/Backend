import {
  type NextFunction,
  Router,
  type Request,
  type Response,
} from "express";
import { upload } from "../middleware/upload.ts";
import {
  deleteFile,
  getFileAndFolder,
  updateFileName,
  uploadFile,
  uploadFolderFile,
} from "../controller/file.controller.ts";
import { requireAuth } from "../middleware/requireAuth.ts";

const router = Router();
// Making folder

router.post("/upload/file", requireAuth, upload.single("file"), uploadFile);

router.post("/upload/*folderId/file", upload.single("file"), uploadFolderFile);
router.get("/", getFileAndFolder);
router.patch("/update/:updateId", updateFileName);
router.delete("/:deleteId", deleteFile);

export default router;
