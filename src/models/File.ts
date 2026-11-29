import { ObjectId } from "mongodb";
import mongoose, { Schema } from "mongoose";
import type { FileRecord } from "../types.ts";
const fileSchema = new mongoose.Schema<FileRecord>(
  {
    parent: {
      type: Schema.Types.Mixed,
      emum: ["/", ObjectId],
      required: true,
    },
    UploadType: {
      required: true,
      type: String,
    },
    ownerId: {
      required: true,
      type: ObjectId,
    },
    originalName: {
      required: true,
      type: String,
    },
    mimeType: {
      required: true,
      type: String,
    },
    size: {
      required: true,
      type: Number,
    },
    ext: {
      required: true,
      type: String,
    },
  },
  { timestamps: true },
);
const File = mongoose.model("File", fileSchema);
export default File;
