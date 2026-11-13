import app from "./app.ts";
import { config } from "../config/config.ts";
import { connectMongo, closeMongo } from "../config/db.ts";

async function main(): Promise<void> {
  await connectMongo();

  const server = app.listen(config.port, () => {
    console.log(`Storage App listening on port ${config.port}`);
  });

  let shuttingDown = false;

  function shutdown(signal: string): void {
    if (shuttingDown) return;

    shuttingDown = true;
    console.log(`${signal} received. Shutting down...`);

    server.close(async (error) => {
      try {
        await closeMongo();
      } catch (closeError) {
        console.error("MongoDB shutdown failed:", closeError);
        process.exitCode = 1;
      }

      if (error) {
        console.error("HTTP server shutdown failed:", error);
        process.exitCode = 1;
      }
    });
  }

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch(async (error: unknown) => {
  console.error("Application startup failed:", error);

  try {
    await closeMongo();
  } catch (closeError) {
    console.error("MongoDB cleanup failed:", closeError);
  }

  process.exitCode = 1;
});
