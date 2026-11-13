import type { Request, Response, NextFunction } from "express";

const allowedOrigins = new Set([
  "http://localhost:3000",
  "http://127.0.0.1:5173",
]);
export function corsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    console.log(origin);
    (res.setHeader("Access-Control-Allow-Credentials", "true"),
      (res.setHeader("Access-Control-Allow-Origin", origin),
      res.setHeader("Vary", "Origin"),
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      )));
    res.setHeader(
      "Access-Control-Allow-Headers",
      "Content-Type , Authorization",
    );
  }

  if (req.method === "OPTIONS") {
    res.status(origin && allowedOrigins.has(origin) ? 204 : 403).end();
    return;
  }
  next();
}
