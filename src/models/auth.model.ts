import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";
import type { User, profile } from "../types.ts";

export const UserModel = {
  async findByEmail(email: string) {
    return getDb().collection<User>("users").findOne({ email: email });
  },
  async createUser({ _id, username, email, password, createdAt }: User) {
    return getDb().collection<User>("users").insertOne({
      _id,
      username,
      email,
      password,
      createdAt,
    });
  },
  async getProfile(userId: ObjectId) {
    return getDb()
      .collection<profile>("users")
      .find({ _id: new ObjectId(userId) })
      .toArray();
  },
};
