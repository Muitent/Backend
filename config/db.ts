import mongoose from "mongoose";
import { config } from "../config/config.ts";

// initialize variable

export async function connectMongo(): Promise<any> {
  try {
    // Return existing connection if already connected (readyState === 1)
    if (mongoose.connection.readyState === 1) {
      return mongoose.connection;
    }
    const connection = await mongoose.connect(config.mongodbUri, {
      dbName: "storage_app",
    });
    console.log("Database Connected Successfully!");
    return connection.connection;
  } catch (error) {
    console.error("MongoDB has not been connected yet", error);
    process.exit(1);
  }
}
mongoose.connection.on("connected", () => {
  console.log("MongoDB Connected Successfully!");
});
mongoose.connection.on("disconnected", () => {
  console.log("MongoDb Disconnected Success");
});
mongoose.connection.on("error", (error) => {
  console.error("MongoDB Connection error: ", error);
});
mongoose.connection.on("reconnected", () => {
  console.log("MongoDB Reconnected!");
});
export async function closeMongo(): Promise<void> {
  try {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
      console.log("MongoDB connection closed.");
    }
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error closing MongoDB connection: ${error.message}`);
    }
  }
}
