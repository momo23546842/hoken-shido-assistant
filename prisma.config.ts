import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma 7 は .env を自動で読まないので、.env があるときだけ読みこむ
// （CI には .env がないため、そのときは読みこまずに進む）
if (existsSync(".env")) {
  process.loadEnvFile();
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations", seed: "node prisma/seed.ts" },
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
