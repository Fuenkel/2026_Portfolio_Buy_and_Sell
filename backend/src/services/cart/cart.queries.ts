import { prisma } from "../../db.js";

export const CART_PRODUCT_SELECT = {
  id: true,
  title: true,
  price: true,
  stock: true,
  categoryId: true,
} as const;

export const CART_ITEM_SELECT = {
  id: true,
  quantity: true,
  product: {
    select: CART_PRODUCT_SELECT,
  },
} as const;

export interface LockedProduct {
  id: number;
  title: string;
  price: number;
  stock: number;
  categoryId: number;
}

export const cartQueries = {
  async getCart(userId: number) {
    const items = await prisma.cartItem.findMany({
      where: { userId },
      orderBy: { id: "asc" },
      select: CART_ITEM_SELECT,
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

  async listRestocks(userId: number) {
    return prisma.restockRequest.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        productId: true,
        createdAt: true,
        product: {
          select: CART_PRODUCT_SELECT,
        },
      },
    });
  },
};
