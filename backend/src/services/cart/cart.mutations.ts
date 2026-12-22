import { prisma } from "../../db.js";
import { AppError } from "../../errors/appError.js";
import { CART_ITEM_SELECT, type LockedProduct } from "./cart.queries.js";
import { restockService } from "./restock.service.js";

const lockProduct = async (
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  productId: number,
): Promise<LockedProduct> => {
  const rows = await tx.$queryRaw<LockedProduct[]>`
    SELECT id, title, price, stock, categoryId
    FROM Product
    WHERE id = ${productId}
    FOR UPDATE
  `;
  const product = rows[0];
  if (!product) {
    throw new AppError(404, "PRODUCT_NOT_FOUND", "상품을 찾을 수 없습니다.");
  }
  return product;
};

export const cartMutations = {
  async addItemOrRequestRestock(
    userId: number,
    productId: number,
    quantity: number,
  ) {
    return prisma.$transaction(async (tx) => {
      const product = await lockProduct(tx, productId);

      if (product.stock <= 0 || product.stock < quantity) {
        const restockRequest = await restockService.createOrGetRequest(
          userId,
          productId,
        );
        return {
          status: 202 as const,
          body: {
            restockRequested: true,
            availableStock: product.stock,
            restockRequest,
          },
        };
      }

      const existing = await tx.cartItem.findUnique({
        where: { userId_productId: { userId, productId } },
        select: { id: true, quantity: true },
      });

      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > product.stock) {
        throw new AppError(
          409,
          "INSUFFICIENT_STOCK",
          `재고가 부족합니다. (현재 재고: ${product.stock}개)`,
        );
      }

      const cartItem = existing
        ? await tx.cartItem.update({
            where: { id: existing.id },
            data: { quantity: nextQty },
            select: CART_ITEM_SELECT,
          })
        : await tx.cartItem.create({
            data: { userId, productId, quantity },
            select: CART_ITEM_SELECT,
          });

      return {
        status: 201 as const,
        body: {
          restockRequested: false,
          cartItem,
        },
      };
    });
  },

  async updateItemQuantity(userId: number, itemId: number, quantity: number) {
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError(
        400,
        "INVALID_ITEM_ID",
        "잘못된 장바구니 항목 ID입니다.",
      );
    }

    return prisma.$transaction(async (tx) => {
      const item = await tx.cartItem.findUnique({
        where: { id: itemId },
        select: { id: true, userId: true, productId: true },
      });

      if (!item || item.userId !== userId) {
        throw new AppError(
          404,
          "CART_ITEM_NOT_FOUND",
          "장바구니 항목을 찾을 수 없습니다.",
        );
      }

      if (quantity <= 0) {
        await tx.cartItem.delete({ where: { id: itemId } });
        return { deleted: true as const, itemId };
      }

      const product = await lockProduct(tx, item.productId);
      if (product.stock < quantity) {
        throw new AppError(
          409,
          "INSUFFICIENT_STOCK",
          `재고가 부족합니다. (현재 재고: ${product.stock}개)`,
        );
      }

      const cartItem = await tx.cartItem.update({
        where: { id: itemId },
        data: { quantity },
        select: CART_ITEM_SELECT,
      });

      return { deleted: false as const, cartItem };
    });
  },

  async removeItem(userId: number, itemId: number) {
    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw new AppError(
        400,
        "INVALID_ITEM_ID",
        "잘못된 장바구니 항목 ID입니다.",
      );
    }

    const result = await prisma.cartItem.deleteMany({
      where: { id: itemId, userId },
    });

    if (result.count === 0) {
      throw new AppError(
        404,
        "CART_ITEM_NOT_FOUND",
        "장바구니 항목을 찾을 수 없습니다.",
      );
    }

    return { deleted: true, itemId };
  },
};
