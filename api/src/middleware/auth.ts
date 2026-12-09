import type { NextFunction, Request, Response } from "express";
import jwt, { type SignOptions } from "jsonwebtoken";
import type { UserRole } from "../models/User";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

export function signToken(payload: TokenPayload, secret: string, expiresIn: string): string {
  return jwt.sign(payload, secret, { expiresIn: expiresIn as SignOptions["expiresIn"] });
}

/** Verifies the bearer token and attaches the caller to the request. */
export function requireAuth(secret: string) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      res.status(401).json({ error: "unauthorized", message: "Missing bearer token" });
      return;
    }
    try {
      const payload = jwt.verify(header.slice("Bearer ".length), secret) as TokenPayload;
      req.user = { id: payload.sub, email: payload.email, role: payload.role };
      next();
    } catch {
      res.status(401).json({ error: "unauthorized", message: "Invalid or expired token" });
    }
  };
}

/** Must run after requireAuth. */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ error: "unauthorized", message: "Missing bearer token" });
    return;
  }
  if (req.user.role !== "admin") {
    res.status(403).json({ error: "forbidden", message: "Administrator role required" });
    return;
  }
  next();
}
