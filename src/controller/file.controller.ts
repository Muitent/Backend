import { NextFunction } from "express";
import { FileModel } from "../models/file.model";
import { ObjectId } from "mongodb";
import { originalFileName, upload } from "../middleware/upload.ts";
import path from "node:path";
import { unlink } from "node:fs/promises";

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
    const result = await FileModel.saveFile(fileRecord);

    return res.status(201).json({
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
};
