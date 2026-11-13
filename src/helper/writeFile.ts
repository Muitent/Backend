import busboy from "busboy";
import e, { type Request, type Response } from "express";
import vsf from "../../vfs/vfsv2.js";
import fs from "fs";
import { pipeline } from "stream";
import path from "path";
interface props {
  req: Request<{ uploadPath: string[] }>;
  res: Response;
}
const writeFile = async ({ req, res }: props) => {
  const uploadPath = `/${(req.params.uploadPath || []).filter(Boolean).join("/")}`;
  console.log(uploadPath);
  let realPath = "";
  try {
    const bb = busboy({ headers: req.headers });
    bb.on("file", (fileName, fileData, info) => {
      const { filename, mimeType } = info;
      const fileExt = path.extname(filename);
      const contentLength = req.headers["content-length"];
      const fileId = vsf.id();
      const diskFileName = fileId + fileExt;
      realPath = path.join(
        process.cwd(),
        "vfs",
        "storage",
        "files",
        diskFileName,
      );
      const parent = vsf.resolver(uploadPath);
      if (!parent) {
        return res.status(404).json({ message: "Folder is not Found" });
      }

      pipeline(fileData, fs.createWriteStream(realPath), (err) => {
        if (err) throw new Error(`Pipeline Failed : ${err}`);
      });

      // save MetaData
      const node = {
        id: fileId,
        type: "file",
        name: fileName,
        parent: parent.id,
        storageFile: realPath,
        size: contentLength,
        mimeType: mimeType,
        ext: fileExt,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      vsf.meta.node[fileId] = node;
      parent.children.push(fileId);
      vsf.save();
      res.json({ message: "File Send", node });
    });
    req.pipe(bb);
  } catch (error) {
    let errorMsg: string;
    if (error instanceof Error) {
      errorMsg = error.message;
    }
    try {
      fs.unlink(realPath, (err) => {
        console.error("Clean Up File");
        return res.status(500).json({ m: errorMsg });
      });
    } catch (error) {
      if (error instanceof Error) {
        console.log(error.message);
      }
    }
  }
};
export default writeFile;
