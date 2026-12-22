import { Router } from "express";
import { AppError } from "../errors/appError.js";
import { requireAuth } from "../middleware/auth.js";
import { authService, signSessionToken } from "../services/auth.service.js";

const router = Router();
const isProd = process.env.NODE_ENV === "production";

const setSessionCookie = (res: import("express").Response, token: string) => {
  res.cookie("session", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 정책 정의 필요
  });
};
router.post("/register", async (req, res, next) => {
  try {
    const loginId = String(req.body?.loginId ?? "").trim();
    const password = String(req.body?.password ?? "");
    const name = String(req.body?.name ?? "").trim();
    const email = req.body?.email ? String(req.body.email).trim() : undefined;
    if (!loginId || password.length < 8 || !name) {
      throw new AppError(
        400,
        "INVALID_INPUT",
        "아이디, 이름, 8자 이상 비밀번호가 필요합니다.",
      );
    }
    const { user, session } = await authService.register({
      loginId,
      password,
      name,
      email,
    });
    setSessionCookie(res, signSessionToken(session));
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const loginId = String(req.body?.loginId ?? "").trim();
    const password = String(req.body?.password ?? "");
    if (!loginId || !password) {
      throw new AppError(
        400,
        "INVALID_INPUT",
        "아이디와 비밀번호를 입력하세요",
      );
    }
    const { user, session } = await authService.login(loginId, password);
    setSessionCookie(res, signSessionToken(session));
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req, res, next) => {
  try {
    const user = await authService.getMe(req.auth!.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

export default router;
