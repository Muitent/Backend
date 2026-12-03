import { type NextFunction, type Request, type Response } from "express";
import { ObjectId } from "mongodb";
import { originalFileName, upload } from "../middleware/upload.ts";
import path from "node:path";
import { rm, unlink } from "node:fs/promises";
import type { FileRecord } from "../types.ts";
import File from "../models/File.ts";
import Folder from "../models/Folder.ts";
const __dirname = import.meta.dirname;

export const uploadFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.log(req.url);
  // console.log("/files Calling", req.headers);
  let savedFilePath: string | undefined;
  const userId = req.session.userId;
  try {
    console.log("object");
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
    const result = await File.create(fileRecord);
    if (!result) {
      return res.status(404).json({ message: "File Upload failed" });
    }

    return res.status(201).json({
      message: "file Uploaded Successfully",
      file: {
        ownerId: userId,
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
};

export const uploadFolderFile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  let folderId = (req.params.folderId as string[])
    .filter(Boolean)
    .pop() as string;
  const folder_id: ObjectId = new ObjectId(folderId);
  console.log("folder_id", folder_id);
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
      parent: folder_id,
      ownerId: new ObjectId(userId),
      originalName: req.file.originalname,
      storageName: originalFileName,
      mimeType: req.file.mimetype,
      ext: path.extname(req.file.filename),
      size: req.file.size,
      createdAt: new Date(),
    };

    const isFolderCreated = await File.findOne({
      ownerId: new ObjectId(userId),
      _id: folderId,
    });
    if (!isFolderCreated) {
      return res.status(400).json({ error: "Folder Not Created" });
    }
    const result = await File.create(fileRecord);

    // Save files info in folder children
    File.updateOne(
      { ownerId: new ObjectId(userId), _id: folder_id },
      { $push: { children: { $each: [String(result.id)] } } },
    ).exec();

    res.status(201).json({
      message: "file Uploaded Successfully",
      file: {
        ownerId: userId,
        id: result.id,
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
};

export const getFileAndFolder = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const userId: ObjectId = new ObjectId(req.session.userId);
  let parent = "/";
  try {
    const [file, folder] = await Promise.all([
      File.find({ ownerId: userId }).lean(),
      Folder.find({ ownerId: userId, parent: parent }).lean(),
    ]);
    res.status(200).json({ file, folder });
  } catch (error) {
    res.status(404).json({ message: "File Not Found", error });
  }
};
export const updateFileName = async (
  req: Request<{ updateId: string }>,
  res: Response,
  next: NextFunction,
) => {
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
      return res.status(404).json({ message: "updatedName Field Is Required" });
    }

    console.log(req.body);
    const updateFileName = await File.updateOne(
      { _id: validId, ownerId: userId },
      { $set: { originalName: updatedName } },
      { upsert: true },
    ).exec();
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
};
export const deleteFile = async (
  req: Request<{ deleteId: string }>,
  res: Response,
  next: NextFunction,
) => {
  const { deleteId } = req.params || null;
  const userId: ObjectId = new ObjectId(req.session.userId);
  let filePath = path.join(__dirname, "../..", "storage", originalFileName);
  console.log(filePath);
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
    await File.deleteOne({ _id: validDeleteId, ownerId: userId });
    await rm(filePath, { recursive: true });
    return res.status(204).json({ message: "File Deleted Successfully" });
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Internal server error", message: error });
  }
};
