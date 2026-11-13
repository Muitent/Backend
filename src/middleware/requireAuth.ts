import type { Request, Response, NextFunction } from "express";
import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // check The Session userID
  const userId = req.session.userId;

  // 1. Is User logged in ?
  if (!userId || !ObjectId.isValid(userId)) {
    return res.status(401).json({ error: "Please Log First" });
  }

  try {
    const user = await getDb()
      .collection("users")
      .findOne({ _id: new ObjectId(userId) });

    if (!user) {
      req.session.destroy((err) => {
        if (err) return next(err);
        return res
          .status(401)
          .json({ error: "User account not found. Please log in again." });
      });
      return;
    }
    // Authenticate
    next();
  } catch (error) {
    next(error);
  }
}
