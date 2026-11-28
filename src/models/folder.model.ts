import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";

import type { FolderRecord } from "../types.ts";
export const FolderModel = {
  async isDuplicateFolder(folderPath: string[], userId: ObjectId) {
    return getDb()
      .collection<FolderRecord>("folder")
      .findOne({ folderPath: folderPath, ownerId: userId });
  },
  async updateChildrenFolder(parent: ObjectId, childrenDir: ObjectId) {
    getDb()
      .collection<FolderRecord>("folder")
      .findOneAndUpdate(
        { _id: parent },
        { $push: { children: childrenDir } },
        { returnDocument: "after" },
      );
  },
  async existFolder(folderName: string) {
    return getDb()
      .collection<FolderRecord>("folder")
      .findOne({ folderName: folderName });
  },
  async createFolder(folderRecord: FolderRecord) {
    return getDb().collection<FolderRecord>("folder").insertOne(folderRecord);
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
};
