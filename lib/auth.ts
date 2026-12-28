// ログインの設定（ADR 005）
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { admin, anonymous, username } from "better-auth/plugins";
import { prisma } from "@/lib/db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // 自分では登録できないようにする。指導担当者は、管理者が登録する
    disableSignUp: true,
  },
  plugins: [
    // ログインIDとパスワードでログインする
    username(),
    // 役割を分ける。登録した人は、はじめは指導担当者（staff）にする
    admin({ defaultRole: "staff", adminRoles: ["admin"] }),
    // ゲスト。登録しなくても使える
    anonymous(),
    // ログインの情報（クッキー）を、Next.js のサーバー側でも正しく扱うための部品。最後に置く決まり
    nextCookies(),
  ],
});
