import crypto from "node:crypto";
import { prisma } from "../../db.js";
import { AppError } from "../../errors/appError.js";

const MAX_FAIL_COUNT = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const authLockService = {
  assertNotLocked(
    lockedUntil: Date | null | undefined,
    now = new Date(),
  ): void {
    if (lockedUntil && lockedUntil > now) {
      throw new AppError(
        423,
        "ACCOUNT_LOCKED",
        "로그인 시도 횟수를 초과해 잠시 잠겼습니다.",
      );
    }
  },

  async recordFailure(
    userId: number,
    currentFailCount: number,
    now = new Date(),
  ): Promise<void> {
    const nextFail = currentFailCount + 1;
    const lockedUntil =
      nextFail >= MAX_FAIL_COUNT
        ? new Date(now.getTime() + LOCK_DURATION_MS)
        : null;

    await prisma.authLock.upsert({
      where: { userId },
      update: { failCount: nextFail, lockedUntil },
      create: { userId, failCount: nextFail, lockedUntil },
    });
  },

  async resetOnSuccess(userId: number): Promise<void> {
    const sessionKey = crypto.randomBytes(16).toString("hex");
    await prisma.authLock.upsert({
      where: { userId },
      update: { failCount: 0, lockedUntil: null, sessionKey },
      create: { userId, failCount: 0, lockedUntil: null, sessionKey },
    });
  },
};
