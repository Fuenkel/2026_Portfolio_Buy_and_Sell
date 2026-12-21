import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "@prisma/client";
import { env } from "./config/env.js";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const createClient = () => {
  const adapter = new PrismaMariaDb(env.databaseUrl);
  return new PrismaClient({ adapter });
};

export const prisma = globalForPrisma.prisma ?? createClient();

if (!env.isProd) {
  globalForPrisma.prisma = prisma;
}
