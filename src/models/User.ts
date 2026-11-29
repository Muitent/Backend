import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      trim: true,
      type: String,
      required: true,
      minLength: [6, "username must be at least 6 character"],
      maxLength: [50, "Name cannot exceed 50 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is Required"],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      minLength: [8, "password must be at least more than 8 character.    "],
    },
  },
  { timestamps: true },
);
const User = mongoose.model("User", userSchema);
export default User;
