import { prisma } from "../../db.js";
import { AppError } from "../../errors/appError.js";

export const restockService = {
  async createOrGetRequest(userId: number, productId: number) {
    return prisma.restockRequest.upsert({
      where: {
        userId_productId: { userId, productId },
      },
      update: {},
      create: { userId, productId },
      select: {
        id: true,
        userId: true,
        productId: true,
        createdAt: true,
      },
    });
  },

  async cancelRequest(userId: number, productId: number) {
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new AppError(400, "INVALID_PRODUCT_ID", "잘못된 상품 ID입니다.");
    }

    const result = await prisma.restockRequest.deleteMany({
      where: { userId, productId },
    });

    if (result.count === 0) {
      throw new AppError(
        404,
        "RESTOCK_NOT_FOUND",
        "재입고 신청 내역을 찾을 수 없습니다.",
      );
    }

    return { cancelled: true, productId };
  },
};
