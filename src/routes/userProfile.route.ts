import {
  type NextFunction,
  Router,
  type Request,
  type Response,
} from "express";
import { getDb } from "../../config/db.ts";
import { ObjectId } from "mongodb";

const router = Router();
interface profile {
  _id: ObjectId;
  name: string;
  email: string;
  createdAt: Date;
}

router.get(
  "/profileInfo",
  async (req: Request, res: Response, next: NextFunction) => {
    const userID = req.session.userId;
    console.log(userID);
    if (!userID) {
      return res.status(401).json({ error: "You are not authorized" });
    }

    const userInfo = await getDb()
      .collection<profile>("users")
      .find({ _id: new ObjectId(userID) })
      .toArray();

    if (!userInfo) {
      return res.status(404).json({ error: "User Not found" });
    }
    console.log(userInfo[0].name);
    res.status(200).json({
      success: true,
      username: userInfo[0].name,
      email: userInfo[0].email,
      createdAt: userInfo[0].createdAt,
    });
  },
);
export default router;
