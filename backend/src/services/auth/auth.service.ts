import { prisma } from "../../db.js";
import { AppError } from "../../errors/appError.js";
import type { UserRole } from "../../middleware/auth.js";
import { authLockService } from "./lock.service.js";
import { hashPassword, signSessionToken, verifyPassword } from "./password.js";

export { signSessionToken };

export interface RegisterInput {
  loginId: string;
  password: string;
  name: string;
  email?: string | undefined;
}

const USER_PUBLIC_SELECT = {
  id: true,
  loginId: true,
  name: true,
  email: true,
  role: true,
  createdAt: true,
} as const;

export const authService = {
  async register(input: RegisterInput) {
    const exists = await prisma.user.findUnique({
      where: { loginId: input.loginId },
      select: { id: true },
    });
    if (exists) {
      throw new AppError(
        409,
        "DUPLICATE_LOGIN_ID",
        "이미 사용 중인 아이디입니다.",
      );
    }

    const user = await prisma.user.create({
      data: {
        loginId: input.loginId,
        passwordHash: hashPassword(input.password),
        name: input.name,
        email: input.email ?? null,
        role: "USER",
      },
      select: USER_PUBLIC_SELECT,
    });

    return {
      user,
      session: { userId: user.id, role: user.role as UserRole },
    };
  },

  async login(loginId: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { loginId },
      include: { lock: true },
    });

    if (!user) {
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "아이디 또는 비밀번호가 올바르지 않습니다.",
      );
    }

    const now = new Date();
    authLockService.assertNotLocked(user.lock?.lockedUntil, now);

    if (!verifyPassword(password, user.passwordHash)) {
      await authLockService.recordFailure(
        user.id,
        user.lock?.failCount ?? 0,
        now,
      );
      throw new AppError(
        401,
        "INVALID_CREDENTIALS",
        "아이디 또는 비밀번호가 올바르지 않습니다.",
      );
    }

    await authLockService.resetOnSuccess(user.id);

    return {
      user: {
        id: user.id,
        loginId: user.loginId,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      session: { userId: user.id, role: user.role as UserRole },
    };
  },

  async getMe(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: USER_PUBLIC_SELECT,
    });
    if (!user) {
      throw new AppError(404, "USER_NOT_FOUND", "사용자를 찾을 수 없습니다.");
    }
    return user;
  },
};
