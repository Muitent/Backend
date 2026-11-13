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
import { requireAuth } from "../middleware/requireAuth.ts";
import { promiseHooks } from "node:v8";
const __dirname = import.meta.dirname;
interface FileRecord {
  parent?: string;
  fullFolder?: string[];
  children?: string[] | undefined;
  UploadType: string;
  folderName?: string;
  ownerId: ObjectId;
  originalName?: string;
  storageName?: string;
  mimeType?: string;
  size?: number;
  createdAt: Date;
  ext?: string;
}

type WildCardParams = {
  folderName: string[];
};

const router = Router();
// Making folder

router.post("/upload/file", upload.single("file"), async (req, res, next) => {
  console.log(req.url);
  // console.log("/files Calling", req.headers);
  let savedFilePath: string | undefined;
  const userId = req.session.userId;
  try {
    // Check if File Upload OR not
    if (!req.file) {
      res
        .status(400)
        .json({ error: "please attach a file using the file field" });
      return;
    }
    savedFilePath = req.file.path;
    const fileRecord: FileRecord = {
      parent: "/",
      UploadType: "file",
      ownerId: new ObjectId(userId),
      originalName: req.file.originalname,
      storageName: originalFileName,
      mimeType: req.file.mimetype,
      ext: path.extname(req.file.filename),
      size: req.file.size,
      createdAt: new Date(),
    };
    const result = await getDb()
      .collection<FileRecord>("files")
      .insertOne(fileRecord);

    res.status(201).json({
      message: "file Uploaded Successfully",
      file: {
        ownerId: userId,
        id: result.insertedId.toString(),
        size: fileRecord.size,
        mimeType: fileRecord.mimeType,
        createdAt: fileRecord.createdAt,
      },
    });
  } catch (error) {
    if (savedFilePath) {
      await unlink(savedFilePath).catch(() => undefined);
    }
    next(error);
  }
});

router.post(
  "/upload/*folderName/file",
  upload.single("file"),
  async (req: Request<WildCardParams>, res, next) => {
    const ParentName = req.params.folderName.filter(Boolean).pop();
    console.log(ParentName);
    console.log(req.url);
    // console.log("/files Calling", req.headers);
    let savedFilePath: string | undefined;
    const userId = req.session.userId;
    try {
      // Check if File Upload OR not
      if (!req.file) {
        res
          .status(400)
          .json({ error: "please attach a file using the file field" });
        return;
      }
      savedFilePath = req.file.path;
      const fileRecord: FileRecord = {
        UploadType: "file",

        parent: ParentName,
        ownerId: new ObjectId(userId),
        originalName: req.file.originalname,
        storageName: originalFileName,
        mimeType: req.file.mimetype,
        ext: path.extname(req.file.filename),
        size: req.file.size,
        createdAt: new Date(),
      };

      const isFolderCreated = await getDb()
        .collection<FileRecord>("folder")
        .findOne({
          ownerId: new ObjectId(userId),
          folderName: ParentName,
        });
      if (!isFolderCreated) {
        return res.status(400).json({ error: "Folder Not Created" });
      }
      const result = await getDb()
        .collection<FileRecord>("files")
        .insertOne(fileRecord);

      // Save files info in folder children
      await getDb()
        .collection<FileRecord>("folder")
        .updateOne(
          { ownerId: new ObjectId(userId), folderName: { $in: [ParentName] } },
          { $push: { children: { $each: [String(result.insertedId)] } } },
        );

      res.status(201).json({
        message: "file Uploaded Successfully",
        file: {
          ownerId: userId,
          id: result.insertedId.toString(),
          size: fileRecord.size,
          mimeType: fileRecord.mimeType,
          createdAt: fileRecord.createdAt,
        },
      });
    } catch (error) {
      if (savedFilePath) {
        await unlink(savedFilePath).catch(() => undefined);
      }
      next(error);
    }
  },
);

router.get("/", async (req, res, next) => {
  const userId: ObjectId = new ObjectId(req.session.userId);

  try {
    const [file, folder] = await Promise.all([
      getDb().collection("files").find({ ownerId: userId }).toArray(),
      getDb()
        .collection<FileRecord>("folder")
        .find({ ownerId: userId, parent: "/" })
        .toArray(),
    ]);
    res.status(200).json({ file, folder });
  } catch (error) {
    res.status(404).json({ message: "File Not Found", error });
  }
});

router.put(
  "/update/:updateId",
  async (req: Request<{ updateId: string }>, res, next) => {
    const { updateId } = req.params || null;

    const userId: ObjectId = new ObjectId(req.session.userId);
    if (!userId) {
      return res
        .status(401)
        .json({ error: "You are Not authorized to update data" });
    }

    if (!ObjectId.isValid(updateId)) {
      return res.status(400).json({ error: "Invalid ID format" });
    }
    const validId: ObjectId = new ObjectId(updateId);
    if (!updateId) {
      return res.status(404).json({ message: "Update id is not be Null" });
    }
    try {
      const { updatedName }: { updatedName: string | null } = req.body || null;
      if (!updatedName) {
        return res
          .status(404)
          .json({ message: "updatedName Field Is Required" });
      }

      console.log(req.body);
      const updateFileName = await getDb()
        .collection("files")
        .updateOne(
          { _id: validId, ownerId: userId },
          { $set: { originalName: updatedName } },
          { upsert: true },
        );
      return res.status(200).json({
        message: "Update Successfully",
        success: true,
        result: updateFileName,
      });
    } catch (error) {
      if (error instanceof Error) {
        return res.status(500).json({ error: error.message });
      }
      return res
        .status(500)
        .json({ error: "Internal server error", message: error });
    }
  },
);

router.delete(
  "/:deleteId",
  async (
    req: Request<{ deleteId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const { deleteId } = req.params || null;
    const userId: ObjectId = new ObjectId(req.session.userId);
    if (!userId) {
      return res
        .status(401)
        .json({ error: "You are Not authorized to Delete data" });
    }
    if (!ObjectId.isValid(deleteId)) {
      return res.status(400).json({ error: "Invalid ID format" });
    }
    const validDeleteId: ObjectId = new ObjectId(deleteId);
    if (!deleteId) {
      return res.status(404).json({ message: "Delete id is not be Null" });
    }
    try {
      await getDb()
        .collection("files")
        .deleteOne({ _id: validDeleteId, ownerId: userId });
      res.status(204).json({ message: "File Deleted Successfully" });
    } catch (error) {
      return res
        .status(500)
        .json({ error: "Internal server error", message: error });
    }
  },
);

export default router;
