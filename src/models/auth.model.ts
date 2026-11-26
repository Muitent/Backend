interface User {
  _id: ObjectId;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}
import { ObjectId } from "mongodb";
import { getDb } from "../../config/db.ts";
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
};
