import { Router } from "express";
import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";
import bcrypt from "bcrypt";
import { requireAuth } from "../middleware/requireAuth.ts";

const router = Router();

interface User {
  _id: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}
// Register
router.post("/register", async (req, res, next) => {
  try {
    const { username, email, password } = req.body ?? {};
    if (
      typeof username !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res
        .status(400)
        .json({ error: "Provide valid name , email password " });
    }

    const normalizedName = username.trim();
    if (normalizedName.length < 6) {
      return res
        .status(400)
        .json({ error: "Name must be at least 6 characters long." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ error: "Email Must be Valid " });
    }

    if (password.length <= 8) {
      return res
        .status(400)
        .json({ error: "Password Must be more than 8 character" });
    }

    const normalizeEmail = email.trim().toLocaleLowerCase();
    const db = getDb();

    const existingUser = await db
      .collection<User>("users")
      .findOne({ email: normalizeEmail });

    if (existingUser) {
      return res
        .status(409)
        .json({ error: "An Account with  this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 14);
    const result = await db.collection<User>("users").insertOne({
      _id: new ObjectId(),
      username: normalizedName,
      email: normalizeEmail,
      password: passwordHash,
      createdAt: new Date(),
    });

    return res.status(201).json({
      message: "Registered successful. Please log in",
      userId: result.insertedId.toString(),
    });
  } catch (error) {
    // Handles a duplicate-email race condition from the unique index.
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return res.status(409).json({
        error: "An account with this email already exists.",
      });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        error: "Invalid email or password.",
      });
    }

    const db = getDb();
    const user = await db
      .collection<User>("users")
      .findOne({ email: email.trim().toLocaleLowerCase() });
    // Use the same message for an unknown email and a  wrong password
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({
        error: "Invalid email or password.",
      });
    }

    // Rotate the session ID after successful authentication;
    req.session.regenerate((err) => {
      if (err) return next(err);

      req.session.userId = user._id.toString();

      req.session.save((saveError) => {
        if (saveError) return next(saveError);

        return res.status(200).json({
          message: "Login successful.",
          user: {
            id: user._id.toString(),
            name: user.username,
            email: user.email,
          },
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    if (!req.session.userId) {
      return res.status(401).json({ error: "Not Authenticate" });
    }
    return res.json({ authenticated: true, userId: req.session.userId });

    // const user = await getDb()
    //   .collection<User>("users")
    //   .findOne({ _id: new ObjectId(req.session.userId) });

    // if (!user) {
    //   return res.status(401).json({ error: "Please log in again." });
    // }

    // return res.status(200).json({
    //   user: {
    //     id: user._id.toString(),
    //     name: user.name,
    //     email: user.email,
    //   },
    // });
  } catch (error) {
    next(error);
  }
});

router.post("/logout", requireAuth, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("auth.sid");
    return res.status(200).json({ message: "Logged out successfully." });
  });
});

export default router;
