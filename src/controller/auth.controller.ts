import { type Request, type Response, type NextFunction } from "express";
import { UserModel } from "../models/auth.model.ts";
import bcrypt from "bcrypt";
import { ObjectId } from "mongodb";

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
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
    const existingUser = await UserModel.findByEmail(normalizeEmail);
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "An Account with  this email already exists." });
    }

    const passwordHash = await bcrypt.hash(password, 14);
    const result = await UserModel.createUser({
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
};
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        error: "Invalid email or password.",
      });
    }

    const user = await UserModel.findByEmail(email.trim().toLocaleLowerCase());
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
};
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  req.session.destroy((error) => {
    if (error) return next(error);

    res.clearCookie("auth.sid");
    return res.status(200).json({ message: "Logged out successfully." });
  });
};
export const profile = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  {
    try {
      if (!req.session.userId) {
        return res.status(401).json({ error: "Not Authenticate" });
      }
      return res.json({ authenticated: true, userId: req.session.userId });
    } catch (error) {
      next(error);
    }
  }
};
