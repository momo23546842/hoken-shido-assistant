// データベースにつなぐ Prisma の部品。アプリの中では、これを1つだけ使い回す
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/lib/generated/prisma/client";

function createPrismaClient() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL が設定されていません（.env を確認してください）");
  }
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

// 開発中は、ファイルを保存するたびにコードが読みこみ直される。
// そのたびに接続が増えないよう、作った部品を globalThis にとっておく
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
