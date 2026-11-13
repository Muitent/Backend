import { MongoClient, type Db } from "mongodb";
import { config } from "../config/config.ts";

// initialize variable
export let client: MongoClient | undefined;
let database: Db | undefined;

export async function connectMongo(): Promise<any> {
  const mongoClient = new MongoClient(config.mongodbUri, {
    serverSelectionTimeoutMS: 5000,
    appName: "storage_app",
  });
  await mongoClient.connect();
  try {
    if (database) {
      return database;
    }
    const db = mongoClient.db(config.databaseName);
    await db.command({ ping: 1 });
    await db.collection("users").createIndex({ email: 1 }, { unique: true });

    await db.command({
      collMod: "users",
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["username", "email", "password"],
          properties: {
            username: {
              bsonType: "string",
              description: "username Must be String",
            },
            email: {
              bsonType: "string",
              pattern: "^[^@]+@[^@]+\\.[^@]+$",
              description: "Email Must Be Valid ",
            },
            password: {
              bsonType: "string",
              description: "password must be greater than 8 ",
              minLength: 8,
              maxLength: 120,
            },
          },
        },
      },
      validationLevel: "strict",
      validationAction: "error",
    });

    client = mongoClient;
    database = db;
    console.log("Database Connected Successfully!");
  } catch (error) {
    await client?.close();
    throw error;
    console.error("MongoDB has not been connected yet");
  }
}
export function getDb(): Db {
  if (!database) {
    throw new Error("Mongo is not Connected");
  }
  return database;
}
export async function closeMongo(): Promise<void> {
  const activeClient = client;
  ((client = undefined), (database = undefined));

  if (activeClient) {
    await activeClient.close();
    console.log("MongoDB connection closed");
  }
}
