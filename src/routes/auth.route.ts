import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";
import bcrypt from "bcrypt";
import { requireAuth } from "../middleware/requireAuth.ts";
import { login, logout, register } from "../controller/auth.controller.ts";
import { userProfile } from "../controller/User.controller.ts";
const router = Router();

interface User {
  _id: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}
// Register
router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, userProfile);
router.post("/logout", requireAuth, logout);

export default router;
