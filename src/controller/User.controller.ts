import { type NextFunction, type Request, type Response } from "express";
import { ObjectId } from "mongodb";
import User from "../models/User.ts";

export const userProfile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const userID = new ObjectId(req.session.userId);
  if (!userID) {
    return res.status(401).json({ error: "You are not authorized" });
  }
  const userInfo = await User.findById({ _id: userID })
    .select("-password")
    .exec();

  if (!userInfo) {
    return res.status(404).json({ error: "User Not found" });
  }
  return res.status(201).json({
    success: true,
    userInfo: userInfo,
  });
};
