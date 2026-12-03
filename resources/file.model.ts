import { ObjectId } from "mongodb";
import type { FileRecord } from "../src/types.ts";
import Folder from "../src/models/Folder.ts";
import File from "../src/models/File.ts";

export const FileModel = {
  async saveFile(fileRecord: FileRecord) {
    return File.insertOne(fileRecord);
  },
  async isFolderCreated(folderId: ObjectId, ownerId: ObjectId) {
    return Folder.findOne({
      ownerId: new ObjectId(ownerId),
      _id: folderId,
    }).exec();
  },
  async createFileRecord(fileRecord: FileRecord) {
    return File.insertOne(fileRecord);
  },
  async saveFileIdInFolder(
    userId: ObjectId,
    folderId: ObjectId,
    insertedId: ObjectId,
  ) {
    return Folder.updateOne(
      { ownerId: new ObjectId(userId), _id: folderId },
      { $push: { children: { $each: [String(insertedId)] } } },
    ).exec();
  },
  async getFileAndFolder(userId: ObjectId, parent?: string) {
    return Promise.all([
      File.find({ ownerId: userId }).lean(),
      Folder.find({ ownerId: userId, parent: parent }).lean(),
    ]);
  },
  async updateFileName(
    userId: ObjectId,
    updatedName: string,
    updateId: ObjectId,
  ) {
    return File.updateOne(
      { _id: updateId, ownerId: userId },
      { $set: { originalName: updatedName } },
      { upsert: true },
    ).exec();
  },
  async deleteFile(fileId: ObjectId, userId: ObjectId) {
    return;
  },
};
