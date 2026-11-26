import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";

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
export const FileModel = {
  async saveFile(fileRecord: FileRecord) {
    return getDb().collection<FileRecord>("files").insertOne(fileRecord);
  },
};
