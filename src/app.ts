import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";
import helmet from "helmet";
import fileRouter from "./routes/uploadFile.route.ts";
import authRouter from "./routes/auth.route.ts";
import multer from "multer";
import { corsMiddleware } from "./middleware/cors.ts";
import session, { Session } from "express-session";
import { MongoStore } from "connect-mongo";
import { requireAuth } from "./middleware/requireAuth.ts";
import userProfile from "./routes/userProfile.route.ts";
import folderRoute from "./routes/folder.route.ts";
const app = express();

app.use(corsMiddleware);
// Remove the Response Technology Use in Browser
app.disable("x-powered-by");
// Add security-related HTTP response Header
app.use(helmet());

// Parse Json Request Body Which Limit 16 kb
app.use(express.json({ limit: "16kb" }));

// Add express-rate-limiter to prevent request Limit in same Ip
const apiLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 60 * 100,
  limit: 50,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req: Request, res: Response, next: NextFunction, options) => {
    res.status(options.statusCode).json({
      success: false,
      error: "RateLimitExceed",
      message: "Too Many Request from this ip",
      retryAfterSeconds: 60,
    });
  },
});
// Use this APi Limiter
app.use("/api", apiLimiter);

app.use(
  session({
    name: "auth.sid",
    secret: process.env.SESSION_SECRET!,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: "sessionId",
      ttl: 60 * 60 * 24,
    }),
    cookie: {
      httpOnly: true,
      secure: "auto",
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24,
    },
  }),
);

// To Check Our Backend is running or not
app.get("/", (_req, res) => {
  res.json({
    message: "Storage App API is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
  });
});

app.use("/api", authRouter);
app.use("/api/files", requireAuth, fileRouter);
app.use("/api", requireAuth, userProfile);
app.use("/folder", requireAuth, folderRoute);

app.use((_req, res) => {
  res.status(404).json({ error: "EndPoint not found" });
});
// Error handling
const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  // 1. Error Handling With MulterError
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    res.status(status).json({
      error:
        status === 413
          ? "File exceeds the maximum allowed size"
          : "Invalid file Upload" + error,
    });
    return;
  }
  // 2. Error handling with the Error is occur .
  if (error instanceof Error && error.message === "Unsupported file type") {
    res.status(400).json({ error: "File Type is not allowed" });
    return;
  }
  console.error("Request Failed", error);
  console.dir(error, { depth: null, colors: true });
  res.status(500).json({ error: "Internal server Error " + error });
};
app.use(errorHandler);
// Export this to server.ts
export default app;
