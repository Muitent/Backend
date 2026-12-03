import { ObjectId } from "mongodb";
import type { User, profile } from "../src/types.ts";
import Users from "../src/models/User.ts";

export const UserModel = {
  async findByEmail(email: string) {
    return Users.findOne({ email: email });
  },
  async createUser({ username, email, password, createdAt }: User) {
    return Users.insertOne({
      username,
      email,
      password,
      createdAt,
    });
  },
};
