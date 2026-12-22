import { raw, Router } from "express";
import { AppError } from "../errors/appError.js";
import { requireAuth } from "../middleware/auth.js";
import { cartService } from "../services/cart.service.js";

const router = Router();
router.use(requireAuth);
const parsePositiveInt = (raw: unknown, code: string, label: string) => {
  const num = Number(raw);
  if (!Number.isInteger(num) || num <= 0) {
    throw new AppError(
      400,
      "INVALID_INPUT",
      `${label}은 1 이상의 정수여야 합니다.`,
    );
  }
  return num;
};

router.get("/items", requireAuth, async (req, res, next) => {
  try {
    const data = await cartService.getCart(req.auth!.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

router.post("/items", requireAuth, async (req, res, next) => {
  try {
    const productId = parsePositiveInt(
      req.body?.productId,
      "INVALID_PRODUCT_ID",
      "상품 ID",
    );
    const quantity = parsePositiveInt(
      req.body?.quantity ?? 1,
      "INVALID_QUANTITY",
      "수량",
    );
    const result = await cartService.addItemOrRequestRestock(
      req.auth!.userId,
      productId,
      quantity,
    );
    res.status(result.status).json(result.body);
  } catch (err) {
    next(err);
  }
});

router.patch("/items/:itemId", async (req, res, next) => {
  try {
    const itemId = parsePositiveInt(
      req.params.itemId,
      "INVALID_ITEM_ID",
      "장바구니 항목 ID",
    );
    const rawQty = req.body?.quantity;
    if (typeof rawQty !== "number" || !Number.isInteger(rawQty)) {
      throw new AppError(400, "INVALID_QUANTITY", "수량은 정수여야 합니다.");
    }
    const result = await cartService.updateItemQuantity(
      req.auth!.userId,
      itemId,
      rawQty,
    );
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.delete("/items/:itemId", async (req, res, next) => {
  try {
    const itemId = parsePositiveInt(
      req.params.itemId,
      "INVALID_ITEM_ID",
      "장바구니 항목 ID",
    );
    const result = await cartService.removeItem(req.auth!.userId, itemId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.get("/restocks", async (req, res, next) => {
  try {
    const items = await cartService.listRestocks(req.auth!.userId);
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

router.delete("/restocks/:productId", async (req, res, next) => {
  try {
    const productId = parsePositiveInt(
      req.params.productId,
      "INVALID_PRODUCT_ID",
      "상품 ID",
    );
    const result = await cartService.cancelRestock(req.auth!.userId, productId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

export default router;
