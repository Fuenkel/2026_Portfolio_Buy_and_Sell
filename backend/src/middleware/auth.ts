import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env.js";
import { AppError } from "../errors/appError.js";

export type UserRole = "USER" | "ADMIN";

export interface AuthSession {
  userId: number;
  role: UserRole;
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthSession;
    }
  }
}

const verifySignedToken = (token: string): AuthSession | null => {
  const [payloadB64, sig] = token.split(".");
  if (!payloadB64 || !sig) return null;

  const expectedSig = crypto
    .createHmac("sha256", env.cookieSecret)
    .update(payloadB64)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return null;
  }
  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    );
    if (Number.isInteger(parsed?.userId) && parsed.userId > 0) {
      return {
        userId: parsed.userId,
        role: parsed.role === "ADMIN" ? "ADMIN" : "USER",
      };
    }
    return null;
  } catch {
    return null;
  }
};

export const requireAuth = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  const token = req.cookies?.session;
  if (!token) {
    return next(new AppError(401, "UNAUTHORIZED", "로그인이 필요합니다."));
  }
  const session = verifySignedToken(token);
  if (!session) {
    return next(
      new AppError(401, "INVALID_SESSION", "세션이 유효하지 않습니다."),
    );
  }
  req.auth = session;
  return next();
};
