import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code = "error",
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export function notFound(req: Request, res: Response): void {
  res.status(404).json({ error: "not_found", message: `No route for ${req.method} ${req.originalUrl}` });
}

/** Wraps an async handler so a rejected promise reaches the error handler. */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    handler(req, res, next).catch(next);
  };
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (error instanceof HttpError) {
    res.status(error.status).json({ error: error.code, message: error.message });
    return;
  }
  if (error instanceof ZodError) {
    res.status(400).json({
      error: "validation_failed",
      message: "Request payload is invalid",
      issues: error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }
  if (error instanceof Error && error.name === "CastError") {
    res.status(400).json({ error: "invalid_id", message: "Malformed identifier" });
    return;
  }
  if (error instanceof Error && (error as Error & { code?: number }).code === 11000) {
    res.status(409).json({ error: "duplicate", message: "That record already exists" });
    return;
  }
  console.error("[api] unhandled error:", error);
  res.status(500).json({ error: "internal_error", message: "Something went wrong" });
}
