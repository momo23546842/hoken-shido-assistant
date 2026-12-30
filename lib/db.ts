// データベースにつなぐ Prisma の部品。アプリの中では、これを1つだけ使い回す
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";
import { poolConfigFromEnv } from "./db-config.ts";

function createPrismaClient() {
  return new PrismaClient({ adapter: new PrismaPg(poolConfigFromEnv()) });
}

// 開発中は、ファイルを保存するたびにコードが読みこみ直される。
// そのたびに接続が増えないよう、作った部品を globalThis にとっておく
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
