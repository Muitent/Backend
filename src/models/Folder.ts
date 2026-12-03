import { ObjectId } from "mongodb";
import mongoose, { Schema } from "mongoose";
export interface FolderRecord {
  ownerId: ObjectId;
  folderName: string;
  parent: ObjectId | "/";
  children: ObjectId[] | [];
  folderPath: string[];
  uploadType: string;
  createdAt: Date;
}
const folderSchema = new mongoose.Schema<FolderRecord>(
  {
    parent: {
      type: Schema.Types.Mixed,
      required: true,
      validate: {
        validator: function (value) {
          return value === "/" || mongoose.Types.ObjectId.isValid(value);
        },
        message: "Parent must be either '/' or a valid object",
      },
    },

    ownerId: {
      required: true,
      type: ObjectId,
    },
    uploadType: {
      type: String,
      required: true,
      default: "folder",
    },
    folderPath: {
      type: [String],
      required: true,
      default: [],
    },
    children: {
      type: [Schema.Types.ObjectId],
      required: true,
    },
    folderName: {
      required: true,
      type: String,
    },
  },
  { timestamps: true },
);

const Folder = mongoose.model("Folder", folderSchema, "folder");
export default Folder;
