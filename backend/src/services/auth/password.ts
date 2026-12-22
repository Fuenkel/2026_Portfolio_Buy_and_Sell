import crypto from "node:crypto";
import { env } from "../../config/env.js";
import type { AuthSession } from "../../middleware/auth.js";

const KEY_LEN = 64;

export const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, KEY_LEN).toString("hex");
  return `${salt}:${derived}`;
};

export const verifyPassword = (
  password: string,
  storedHash: string,
): boolean => {
  const [salt, expectedHex] = storedHash.split(":");
  if (!salt || !expectedHex) return false;

  const actualBuf = crypto.scryptSync(password, salt, KEY_LEN);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
};

export const signSessionToken = (session: AuthSession): string => {
  const payloadB64 = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", env.cookieSecret)
    .update(payloadB64)
    .digest("base64url");
  return `${payloadB64}.${sig}`;
};
