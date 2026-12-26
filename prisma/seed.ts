// 根拠データ（data/dishes.csv）を、データベースの dishes の表に入れる
// 実行：npx prisma db seed
import { readFileSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { z } from "zod";
import { PrismaClient } from "../lib/generated/prisma/client.ts";
import { parseCsvWithHeader } from "../lib/eval/csv.ts";

// dishes.csv の1行の形。外から読むデータなので Zod で確かめる
const dishRowSchema = z.object({
  name: z.string().min(1),
  kcal_per_serving: z.coerce.number().positive(),
  source: z.string().min(1),
  note: z.string(),
});

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL が設定されていません（.env を確認してください）");
  }
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });

  try {
    // 何度実行しても同じ料理が重ならないよう、表が空のときだけ入れる
    const count = await prisma.dish.count();
    if (count > 0) {
      console.log(`dishes にはすでに ${count} 件あるので、入れませんでした`);
      return;
    }

    const csv = readFileSync("data/dishes.csv", "utf8");
    const rows = parseCsvWithHeader(csv).map((row) => dishRowSchema.parse(row));

    await prisma.dish.createMany({
      data: rows.map((row) => ({
        name: row.name,
        kcalPerServing: row.kcal_per_serving,
        source: row.source,
      })),
    });
    console.log(`dishes に ${rows.length} 件入れました`);
  } finally {
    // うまくいっても失敗しても、データベースとの接続を閉じる
    await prisma.$disconnect();
  }
}

main();
