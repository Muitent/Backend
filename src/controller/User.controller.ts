import { type NextFunction, type Request, type Response } from "express";
import { UserModel } from "../models/auth.model.ts";
import { ObjectId } from "mongodb";

export const userProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const userID = new ObjectId(req.session.userId);
  if (!userID) {
    return res.status(401).json({ error: "You are not authorized" });
  }
  const userInfo = await UserModel.getProfile(userID);

  if (!userInfo) {
    return res.status(404).json({ error: "User Not found" });
  }
  res.status(200).json({
    success: true,
    username: userInfo[0].name,
    email: userInfo[0].email,
    createdAt: userInfo[0].createdAt,
  });
};
