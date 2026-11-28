import {
  type Response,
  type Request,
  type NextFunction,
  Router,
} from "express";
import { client, getDb } from "../../config/db.ts";
import { ObjectId } from "mongodb";
import { upload, originalFileName } from "../middleware/upload.ts";
import path from "node:path";
import { rm, unlink } from "node:fs/promises";
import { createFolder, getFolder } from "../controller/folder.controller.ts";

const router: Router = Router();

// Making Folder
router.post("/create/*folderName", createFolder);
// router.post(
//   "/upload/*folderName/file",
//   upload.single("file"),
//   async (req: Request, res, next) => {
//     let folderArr = req.params.folderName as unknown as string[];
//     folderArr = folderArr.filter(Boolean);
//     const folderName = folderArr.pop();
//     console.log(folderName);
//     // console.log("/files Calling", req.headers);
//     let savedFilePath: string | undefined;
//     const userId = req.session.userId;
//     try {
//       // Check if File Upload OR not
//       if (!req.file) {
//         res
//           .status(400)
//           .json({ error: "please attach a file using the file field" });
//         return;
//       }
//       savedFilePath = req.file.path;
//       const fileRecord: FileRecord = {
//         UploadType: "file",
//         parent: folderName,
//         ownerId: new ObjectId(userId),
//         originalName: req.file.originalname,
//         storageName: originalFileName,
//         mimeType: req.file.mimetype,
//         ext: path.extname(req.file.filename),
//         size: req.file.size,
//         createdAt: new Date(),
//       };

//       const isFolderCreated = await getDb()
//         .collection<FolderRecord>("folder")
//         .findOne({
//           ownerId: new ObjectId(userId),
//           folderName: folderName,
//         });
//       if (!isFolderCreated) {
//         return res.status(400).json({ error: "Folder Not Created" });
//       }
//       const result = await getDb()
//         .collection<FileRecord>("files")
//         .insertOne(fileRecord);

//       // Save files info in folder children
//       await getDb()
//         .collection<FileRecord>("folder")
//         .updateOne(
//           { ownerId: new ObjectId(userId), folderName: folderName },
//           { $push: { children: result.insertedId } },
//         );

//       res.status(201).json({
//         message: "file Uploaded Successfully",
//         file: {
//           ownerId: userId,
//           id: result.insertedId.toString(),
//           size: fileRecord.size,
//           mimeType: fileRecord.mimeType,
//           createdAt: fileRecord.createdAt,
//         },
//       });
//     } catch (error) {
//       if (savedFilePath) {
//         await unlink(savedFilePath).catch(() => undefined);
//       }
//       next(error);
//     }
//   },
// );
router.get("/*folderName", getFolder);
// router.put(
//   "/updateFolder/:folderId",
//   async (
//     req: Request<{ folderId: string }>,
//     res: Response,
//     next: NextFunction,
//   ) => {},
// );

// router.delete(
//   "/:folderDeleteId",
//   async (
//     req: Request<{ folderDeleteId: string }>,
//     res: Response,
//     next: NextFunction,
//   ) => {

// );
interface Move {
  prevFolderName: string;
  uploadType: string;
}

// router.patch("/:from-:to/", async (req, res) => {
//   const userId = req.session.userId;
//   const { from, to } = req.params;
//   const data: Move = req.body;
//   try {
//     console.log(data.prevFolderName === "/");
//     let children = data.prevFolderName === "/" ? from : data.prevFolderName;
//     getDb()
//       .collection<FileRecord>(data.uploadType === "file" ? "files" : "folder")
//       .findOneAndUpdate({ _id: new ObjectId(from) }, { $set: { parent: to } });

//     // FOlder children add

//     getDb()
//       .collection<FolderRecord>("folder")
//       .findOneAndUpdate(
//         { _id: new ObjectId(to) },
//         {
//           $push: {
//             children: children,
//           },
//         },
//       );
//     return res.status(201).json({ message: "Move Successfully" });
//   } catch (error) {
//     error instanceof Error
//       ? res.status(400).json({ error: error })
//       : res.status(400).json({ error: "Something Went Wrong" });
//   }
//   // MAKing FIle parent change
// });

// router.post(`
//   "/folderMove/:from-:to",
//   async (req: Request<folderMove>, res: Response, next: NextFunction) => {
//     const { from, to }: folderMove = req.params;
//     if (!ObjectId.isValid(from && to)) {
//       return res.status(400).json({ error: "invalid Fileid" });
//     }
//     const userId = req.session.userId;
//     const session = client?.startSession();
//     try {
//       session?.startTransaction();
//       await getDb()
//         .collection("files")
//         .updateOne({ _id: new ObjectId(from) }, { _id: new ObjectId(to) });
//     } catch (error) {}
//   },
// );
export default router;
