import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";
import type { FileRecord } from "../types.ts";

export const FileModel = {
  async saveFile(fileRecord: FileRecord) {
    return getDb().collection<FileRecord>("files").insertOne(fileRecord);
  },
  async isFolderCreated(FolderName: string, ownerId: ObjectId) {
    return getDb()
      .collection<FileRecord>("folder")
      .findOne({
        ownerId: new ObjectId(ownerId),
        folderName: FolderName,
      });
  },
  async createFileRecord(fileRecord: FileRecord) {
    return getDb().collection<FileRecord>("files").insertOne(fileRecord);
  },
  async saveFileIdInFolder(
    userId: ObjectId,
    folderName: string,
    insertedId: ObjectId,
  ) {
    getDb()
      .collection<FileRecord>("folder")
      .updateOne(
        { ownerId: new ObjectId(userId), folderName: { $in: [folderName] } },
        { $push: { children: { $each: [String(insertedId)] } } },
      );
  },
  async getFileAndFolder(userId: ObjectId, parent?: string) {
    return Promise.all([
      getDb().collection("files").find({ ownerId: userId }).toArray(),
      getDb()
        .collection<FileRecord>("folder")
        .find({ ownerId: userId, parent: "/" })
        .toArray(),
    ]);
  },
  async updateFileName(
    userId: ObjectId,
    updatedName: string,
    updateId: ObjectId,
  ) {
    getDb()
      .collection("files")
      .updateOne(
        { _id: updateId, ownerId: userId },
        { $set: { originalName: updatedName } },
        { upsert: true },
      );
  },
  async deleteFile(fileId: ObjectId, userId: ObjectId) {
    return getDb()
      .collection("files")
      .deleteOne({ _id: fileId, ownerId: userId });
  },
};
