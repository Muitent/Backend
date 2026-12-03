import { ObjectId } from "mongodb";

export type FileRecord = {
  parent: "/" | ObjectId;
  UploadType: string;
  ownerId: ObjectId;
  originalName: string;
  storageName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
  ext: string;
};
export interface FolderRecord {
  ownerId: ObjectId;
  folderName: string;
  parent: ObjectId | "/";
  children: ObjectId[] | [];
  folderPath: string[];
  uploadType: string;
  createdAt: Date;
}
interface folderMove {
  from: string;
  to: string;
}

interface WildCardParams {
  folderName: string[];
}
export interface User {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}
export interface profile {
  _id: ObjectId;
  name: string;
  email: string;
  createdAt: Date;
}
