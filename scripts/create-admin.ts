// 最初の管理者を作る。実行：npm run admin:create -- （ログインID）
import { randomBytes } from "node:crypto";
import { auth } from "../lib/auth.ts";
import { prisma } from "../lib/db.ts";
import { staffEmail, usernameSchema } from "../lib/staff.ts";

async function main() {
  const parsed = usernameSchema.safeParse(process.argv[2] ?? "");
  if (!parsed.success) {
    throw new Error(`ログインIDの形がちがいます：${parsed.error.issues[0].message}`);
  }
  const username = parsed.data;

  // パスワードは自動で作る（コマンドに書くと、ターミナルの履歴に残るため）
  const password = randomBytes(12).toString("base64url");

  await auth.api.createUser({
    body: {
      email: staffEmail(username),
      password,
      name: username,
      role: "admin",
      data: { username, displayUsername: username },
    },
  });

  console.log(`管理者「${username}」を作りました`);
  console.log(`パスワード：${password}`);
  console.log("このパスワードは、もう一度は表示されません。メモしてから画面を閉じてください");
}

main().finally(() => prisma.$disconnect());
