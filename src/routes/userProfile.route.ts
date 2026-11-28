import {
  type NextFunction,
  Router,
  type Request,
  type Response,
} from "express";
import { getDb } from "../../config/db.ts";
import { ObjectId } from "mongodb";
import { userProfile } from "../controller/User.controller.ts";

const router = Router();

router.get("/profileInfo", userProfile);
export default router;
