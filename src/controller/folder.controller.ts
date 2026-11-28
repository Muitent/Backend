import { type Response, type Request, type NextFunction } from "express";
import { ObjectId } from "mongodb";
import { FolderModel } from "../models/folder.model.ts";
import { FileModel } from "../models/file.model.ts";
import path from "node:path";
import { rm } from "node:fs/promises";
import type { FolderRecord, FileRecord } from "../types.ts";
const __dirname = import.meta.dirname;

export const createFolder = async (
  req: Request<{ folderName: string[] }>,
  res: Response,
  next: NextFunction,
) => {
  const folderArr = req.params.folderName.filter(Boolean);
  const userId = new ObjectId(req.session.userId);
  let parent: ObjectId | "/" = "/";
  const childrenDir: string | undefined = [...folderArr].pop();
  try {
    const duplicateFolder = await FolderModel.isDuplicateFolder(
      folderArr,
      userId,
    );
    if (duplicateFolder) {
      return res.status(400).json({ error: "Folder Already Created!!" });
    }
    let response;
    for (const folderName of folderArr) {
      const createRes = await createFolder(folderName);
      parent = createRes;
    }
    return res
      .status(201)
      .json({ message: "folder Created", ObjectId: parent });
    // save Children

    // children array save

    async function createFolder(folderName: string): Promise<ObjectId> {
      const folderRecord: FolderRecord = {
        ownerId: new ObjectId(userId),
        createdAt: new Date(),
        children: [],
        parent: parent,
        folderName: folderName,
        folderPath: folderArr,
        uploadType: "folder",
      };

      const existFolder = await FolderModel.existFolder(folderName);
      if (existFolder) {
        return existFolder._id;
      }
      const response = await FolderModel.createFolder(folderRecord);
      if (ObjectId.isValid(parent)) {
        await FolderModel.updateChildrenFolder(
          parent as ObjectId,
          response.insertedId,
        );
      }
      return response.insertedId;
    }
  } catch (error) {
    console.error(error);
    return res.status(400).json({ error: error });
  }
};
export const getFolder = async (
  req: Request<{ folderName: string[] }>,
  res: Response,
  next: NextFunction,
) => {
  const userId: ObjectId = new ObjectId(req.session.userId);

  let folderName: string | undefined = req.params.folderName.pop();
  try {
    const [file, folder] = await FileModel.getFileAndFolder(userId, folderName);
    if (!file) {
      res.status(404).json({ error: "File Not Found" });
    }
    res.status(200).json({ file, folder });
  } catch (error) {
    res.status(400).json({ error });
  }
};
// export const renameFolder = async (
//   req: Request,
//   res: Response,
//   next: NextFunction,
// ) => {
//   const updateFolderId = req.params.folderId.toLocaleString();
//   const { folderName }: { folderName: string | null } = req.body || null;
//   if (!folderName) {
//     return res.status(404).json({ message: "folderName Field Is Required" });
//   }
//   if (!updateFolderId) {
//     return res
//       .status(404)
//       .json({ error: "folderId must be Required in params" });
//   }
//   try {
//     const updateResponse = await FolderModel.renameFolder(
//       new ObjectId(updateFolderId),
//       folderName,
//     );
//     res.status(201).json({
//       message: "FolderName Change Successfully",
//       result: updateResponse,
//     });
//   } catch (error) {
//     console.log(error);
//     res.status(400).json({ error: error });
//   }
// };
// export const deleteFolder = async (
//   req: Request<{ folderDeleteId: string }>,
//   res: Response,
//   next: NextFunction,
// ) => {
//   let pathOfFile = path.join(__dirname, "../..", "storage");
//   const folderDeleteId: string = req.params.folderDeleteId;
//   if (!folderDeleteId) {
//     return res
//       .status(400)
//       .json({ error: "folderDeleteId must be required to params" });
//   } else {
//     deleteDirectory(new ObjectId(folderDeleteId));
//   }
//   // console.log(folder);
//   async function deleteDirectory(folderDeleteId: ObjectId) {
//     try {
//       const [files, folders] = await Promise.all([
//         getDb()
//           .collection<FileRecord>("files")
//           .find({ parent: folderDeleteId })
//           .toArray(),
//         getDb()
//           .collection<FolderRecord>("folder")
//           .findOneAndDelete({ parent: folderDeleteId }),
//       ]);
//       for (const file of files) {
//         pathOfFile = path.join(pathOfFile, file.storageName!);
//         await rm(pathOfFile);
//       }

//       await getDb()
//         .collection<FolderRecord>("folder")
//         .findOneAndDelete({ folderName: folderDeleteId });
//       return res.status(204).end();
//     } catch (error) {
//       res.status(400).json({ error: error });
//     }
//   }
// };

export const deleteFolderAndFile = async (
  req: Request<{ folderDeleteId: string }>,
  res: Response,
  next: NextFunction,
) => {
  let pathOfFile = path.join(__dirname, "../..", "storage");
  const folderDeleteId: string = req.params.folderDeleteId;
  if (!folderDeleteId && !ObjectId.isValid(folderDeleteId)) {
    return res
      .status(400)
      .json({ error: "folderDeleteId must be required to params" });
  } else {
    deleteDirectory(new ObjectId(folderDeleteId));
  }
  // console.log(folder);
  async function deleteDirectory(deleteId: ObjectId) {
    try {
      const [files, folders] = await FolderModel.findFileAndFolder(deleteId);
      for (const file of files) {
        pathOfFile = path.join(pathOfFile, file.storageName!);
        await rm(pathOfFile);
      }
      for (const folder of folders) {
        deleteDirectory(folder._id);
        await FolderModel.deleteFolder(folder._id);
      }
      await FolderModel.deleteFolder(deleteId);
      return res.status(204).end();
    } catch (error) {
      res.status(400).json({ error: error });
    }
  }
};
