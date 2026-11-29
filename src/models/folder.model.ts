import { ObjectId } from "mongodb";

import type { FolderRecord, FileRecord } from "../types.ts";
import Folder from "./Folder.ts";
import File from "./File.ts";
export const FolderModel = {
  async isDuplicateFolder(folderPath: string[], userId: ObjectId) {
    return Folder.findOne({ folderPath: folderPath, ownerId: userId });
  },
  async updateChildrenFolder(parent: ObjectId, childrenDir: ObjectId) {
    return Folder.findByIdAndUpdate(
      { id: parent },
      { $push: { children: childrenDir } },
      { returnDocument: "after" },
    );
  },
  async existFolder(folderName: string) {
    return Folder.findOne({ folderName: folderName });
  },
  async createFolder(folderRecord: FolderRecord) {
    return Folder.insertOne(folderRecord);
  },
  // async renameFolder(renameFolderId: ObjectId, folderName: string) {
  //   getDb()
  //     .collection<FileRecord>("folder")
  //     .findOneAndUpdate(
  //       { _id: new ObjectId(renameFolderId) },
  //       { $set: { folderName: folderName } },
  //       { upsert: true },
  //     );
  // },
  async findFileAndFolder(deleteId: ObjectId) {
    return Promise.all([
      File.find({ parent: deleteId }).lean(),
      Folder.find({ parent: deleteId }),
    ]);
  },
  async deleteFolder(deleteId: ObjectId) {
    return Folder.deleteOne({ _id: deleteId });
  },
};
