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

const router: Router = Router();

interface folderMove {
  from: string;
  to: string;
}
interface FolderRecord {
  ownerId: ObjectId;
  folderName: string;
  parent: string;
  children: string[] | [];
  folderPath: string[];
  uploadType: string;
  createdAt: Date;
}
interface WildCardParams {
  folderName: string[];
}
interface FileRecord {
  parent?: string;
  UploadType: string;
  ownerId: ObjectId;
  originalName: string;
  storageName: string;
  mimeType: string;
  size: number;
  createdAt: Date;
  ext: string;
}
// Making Folder
router.post(
  "/create/*folderName",
  async (req: Request<WildCardParams>, res, next) => {
    const folderArr = req.params.folderName.filter(Boolean);
    const userId = new ObjectId(req.session.userId);
    let parent = "/";
    const childrenDir: string | undefined = [...folderArr].pop();
    console.log("childrenDir", childrenDir);
    try {
      const duplicateFolder = await getDb()
        .collection<FolderRecord>("folder")
        .findOne({ parent: parent, folderPath: folderArr });

      if (duplicateFolder) {
        return res.status(400).json({ error: "Folder Already Created!!" });
      }
      let response;
      for (const folderName of folderArr) {
        const createRes = await createFolder(folderName);
        parent = folderName;
        console.log(parent);
        response = createRes;
      }
      return res.status(201).json(response);
      // save Children

      // children array save

      async function createFolder(folderName: string) {
        const folderRecord: FolderRecord = {
          ownerId: new ObjectId(userId),
          createdAt: new Date(),
          children: [],
          parent: parent,
          folderName: folderName,
          folderPath: folderArr,
          uploadType: "folder",
        };

        await getDb()
          .collection<FolderRecord>("folder")
          .findOneAndUpdate(
            { folderName: parent },
            { $push: { children: childrenDir } },
            { returnDocument: "after" },
          );

        const existFolder = await getDb()
          .collection<FolderRecord>("folder")
          .findOne({ folderName: folderName });
        if (existFolder) {
          return;
        }
        const response = await getDb()
          .collection<FolderRecord>("folder")
          .insertOne(folderRecord);

        return {
          message: "Folder Created Successfully",
          folderRecord: { ...folderRecord, _id: response.insertedId },
        };
      }
    } catch (error) {
      console.error(error);
      return res.status(400).json({ error: error });
    }
  },
);
router.post(
  "/upload/*folderName/file",
  upload.single("file"),
  async (req: Request, res, next) => {
    let folderArr = req.params.folderName as unknown as string[];
    folderArr = folderArr.filter(Boolean);
    const folderName = folderArr.pop();
    console.log(folderName);
    // console.log("/files Calling", req.headers);
    let savedFilePath: string | undefined;
    const userId = req.session.userId;
    try {
      // Check if File Upload OR not
      if (!req.file) {
        res
          .status(400)
          .json({ error: "please attach a file using the file field" });
        return;
      }
      savedFilePath = req.file.path;
      const fileRecord: FileRecord = {
        UploadType: "file",
        parent: folderName,
        ownerId: new ObjectId(userId),
        originalName: req.file.originalname,
        storageName: originalFileName,
        mimeType: req.file.mimetype,
        ext: path.extname(req.file.filename),
        size: req.file.size,
        createdAt: new Date(),
      };

      const isFolderCreated = await getDb()
        .collection<FolderRecord>("folder")
        .findOne({
          ownerId: new ObjectId(userId),
          folderName: folderName,
        });
      if (!isFolderCreated) {
        return res.status(400).json({ error: "Folder Not Created" });
      }
      const result = await getDb()
        .collection<FileRecord>("files")
        .insertOne(fileRecord);

      // Save files info in folder children
      await getDb()
        .collection<FileRecord>("folder")
        .updateOne(
          { ownerId: new ObjectId(userId), folderName: folderName },
          { $push: { children: result.insertedId } },
        );

      res.status(201).json({
        message: "file Uploaded Successfully",
        file: {
          ownerId: userId,
          id: result.insertedId.toString(),
          size: fileRecord.size,
          mimeType: fileRecord.mimeType,
          createdAt: fileRecord.createdAt,
        },
      });
    } catch (error) {
      if (savedFilePath) {
        await unlink(savedFilePath).catch(() => undefined);
      }
      next(error);
    }
  },
);
router.get(
  "/*folderName",
  async (req: Request<WildCardParams>, res: Response, next: NextFunction) => {
    const userId: ObjectId = new ObjectId(req.session.userId);

    let folderName: string | undefined = req.params.folderName.pop();
    try {
      const [file, folder] = await Promise.all([
        getDb().collection("files").find({ ownerId: userId }).toArray(),
        getDb()
          .collection<FileRecord>("folder")
          .find({ ownerId: userId, parent: folderName })
          .toArray(),
      ]);
      if (!file) {
        res.status(404).json({ error: "File Not Found" });
      }
      res.status(200).json({ file, folder });
    } catch (error) {
      res.status(400).json({ error });
    }
  },
);
router.put(
  "/updateFolder/:folderId",
  async (
    req: Request<{ folderId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    const updateFolderId = req.params?.folderId;
    const { folderName }: { folderName: string | null } = req.body || null;
    if (!folderName) {
      return res.status(404).json({ message: "folderName Field Is Required" });
    }
    if (!updateFolderId) {
      return res
        .status(404)
        .json({ error: "folderId must be Required in params" });
    }
    try {
      const updateResponse = await getDb()
        .collection<FileRecord>("folder")
        .findOneAndUpdate(
          { _id: new ObjectId(updateFolderId) },
          { $set: { folderName: folderName } },
          { upsert: true },
        );
      res.status(201).json({
        message: "FolderName Change Successfully",
        result: updateResponse,
      });
    } catch (error) {
      console.log(error);
      res.status(400).json({ error: error });
    }
  },
);

router.delete(
  "/:folderDeleteId",
  async (
    req: Request<{ folderDeleteId: string }>,
    res: Response,
    next: NextFunction,
  ) => {
    let pathOfFile = path.join(__dirname, "../..", "storage");
    const folderDeleteId: string = req.params.folderDeleteId;
    if (!folderDeleteId) {
      return res
        .status(400)
        .json({ error: "folderDeleteId must be required to params" });
    } else {
      deleteDirectory();
    }
    // console.log(folder);
    async function deleteDirectory() {
      try {
        const [files, folders] = await Promise.all([
          getDb()
            .collection<FileRecord>("files")
            .find({ parent: folderDeleteId })
            .toArray(),
          getDb()
            .collection<FileRecord>("folder")
            .findOneAndDelete({ parent: folderDeleteId }),
        ]);
        for (const file of files) {
          pathOfFile = path.join(pathOfFile, file.storageName!);
          await rm(pathOfFile);
        }

        await getDb()
          .collection<FileRecord>("folder")
          .findOneAndDelete({ folderName: folderDeleteId });
        return res.status(204).end();
      } catch (error) {
        res.status(400).json({ error: error });
      }
    }
  },
);
interface Move {
  prevFolderName: string;
  uploadType: string;
}

router.patch("/:from-:to/", async (req, res) => {
  const userId = req.session.userId;
  const { from, to } = req.params;
  const data: Move = req.body;
  try {
    console.log(data.prevFolderName === "/");
    let children = data.prevFolderName === "/" ? from : data.prevFolderName;
    getDb()
      .collection<FileRecord>(data.uploadType === "file" ? "files" : "folder")
      .findOneAndUpdate({ _id: new ObjectId(from) }, { $set: { parent: to } });

    // FOlder children add

    getDb()
      .collection<FolderRecord>("folder")
      .findOneAndUpdate(
        { _id: new ObjectId(to) },
        {
          $push: {
            children: children,
          },
        },
      );
    return res.status(201).json({ message: "Move Successfully" });
  } catch (error) {
    error instanceof Error
      ? res.status(400).json({ error: error })
      : res.status(400).json({ error: "Something Went Wrong" });
  }
  // MAKing FIle parent change
});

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
