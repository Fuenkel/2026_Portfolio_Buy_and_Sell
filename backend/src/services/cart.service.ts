import { prisma } from "../db.js";
import { AppError } from "../errors/appError.js";

interface LockedProduct {
  id: number;
  title: string;
  price: number;
  stock: number;
  categoryId: number;
}

export const cartService = {
  async getCart(userId: number) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      orderBy: { id: "desc" },
      select: {
        id: true,
        quantity: true,
        product: {
          select: {
            id: true,
            title: true,
            price: true,
            stock: true,
            categoryId: true,
          },
        },
      },
    });

    const summary = items.reduce(
      (acc, item) => ({
        totalQuantity: acc.totalQuantity + item.quantity,
        totalAmount: acc.totalAmount + item.quantity * item.product.price,
      }),
      { totalQuantity: 0, totalAmount: 0 },
    );

    return { items, summary };
  },

  async addItemOrRequestRestock(
    userId: number,
    productId: number,
    quantity: number,
  ) {
    return prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<LockedProduct[]>`
        SELECT id, title, price, stock, categoryId
        FROM Product
        WHERE id = ${productId}
        FOR UPDATE
      `;

      const product = rows[0];
      if (!product) {
        throw new AppError(
          404,
          "PRODUCT_NOT_FOUND",
          "상품을 찾을 수 없습니다.",
        );
      }

      if (product.stock < quantity) {
        const pending = await tx.restockRequest.findFirst({
          where: { userId, productId, status: "PENDING" },
        });

        const restockRequest = pending
          ? await tx.restockRequest.update({
              where: { id: pending.id },
              data: { requestedQty: { increment: quantity } },
            })
          : await tx.restockRequest.create({
              data: {
                userId,
                productId,
                requestedQty: quantity,
                status: "PENDING",
              },
            });

        return {
          status: 202 as const,
          body: {
            restockRequested: true,
            availableStock: product.stock,
            restockRequest,
          },
        };
      }

      const cartItem = await tx.cartItem.upsert({
        where: { userId_productId: { userId, productId } },
        update: { quantity: { increment: quantity } },
        create: { userId, productId, quantity },
        select: {
          id: true,
          quantity: true,
          product: {
            select: { id: true, title: true, price: true, stock: true },
          },
        },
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
};
