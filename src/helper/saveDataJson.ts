import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export default async function (
  fileName?: string,
  fileSize?: number | null,
  contentType?: string | undefined,
  modifiedDate?: string | string[] | undefined,
  ext?: string | undefined,
  dir?: string,
) {
  console.log("called");
  const __dirname = import.meta.dirname;
  const filePath = path.join(
    __dirname,
    "../../",
    "store",
    "fileMetaData.jsonl",
  );

  interface fileMetaData {
    file_id: crypto.UUID;
    filename: string;
    size: number | null;
    content_type: string | undefined;
    modified: string | string[] | undefined;
    ext: string | undefined;
    dir?: string;
    ownerId: crypto.UUID;
  }
  try {
    const newRecord: fileMetaData = {
      file_id: crypto.randomUUIDv7(),
      filename: decodeURIComponent(fileName ?? ""),
      content_type: contentType,
      size: Number(fileSize),
      modified: modifiedDate,
      ext: ext,
      dir: dir,
      ownerId: crypto.randomUUID(),
    };

    // 2. Turn it into a single-line string and add a newline character (\n)
    const logLine = JSON.stringify(newRecord) + "\n";
    await fs.appendFile(filePath, logLine, "utf8");
  } catch (error) {
    console.log(error);
  }
  console.log(filePath);
}
