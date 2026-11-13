import "dotenv/config";

function requiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error("Missing required environment variable");
  }
  return value;
}
const portValue = process.env.PORT || 3000;
const PORT = Number(portValue);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error("PORT must be a valid TCP port number");
}
export const config = {
  port: PORT,
  mongodbUri: requiredEnv("MONGODB_URI"),
  databaseName: requiredEnv("DB_NAME"),
  fileSizes: 100 * 1024 * 1024,
};
