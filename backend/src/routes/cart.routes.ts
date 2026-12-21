import { Router } from "express";
import { AppError } from "../errors/appError.js";
import { requireAuth } from "../middleware/auth.js";
import { cartService } from "../services/cart.service.js";

const router = Router();
const parsePositiveInt = (value: unknown, fieldName: string): number => {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(
      400,
      "INVALID_INPUT",
      `${fieldName}은 1 이상의 정수여야 합니다.`,
    );
  }
  return num;
};

router.get("/items", requireAuth, async (req, res, next) => {
  try {
    const data = await cartService.getCart(req.auth!.userId);
    return res.json(data);
  } catch (err) {
    return next(err);
  }
});

router.post("/items", requireAuth, async (req, res, next) => {
  try {
    const productId = parsePositiveInt(req.body?.productId, "productId");
    const quantity = parsePositiveInt(req.body?.quantity ?? 1, "quantity");
    const result = await cartService.addItemOrRequestRestock(
      req.auth!.userId,
      productId,
      quantity,
    );
    return res.status(result.status).json(result.body);
  } catch (err) {
    return next(err);
  }
});

export default router;
