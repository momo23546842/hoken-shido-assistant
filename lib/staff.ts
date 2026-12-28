// 指導担当者・管理者を登録するときのルール
import { z } from "zod";

// メールアドレスの欄に入れる、実在しないアドレスのドメイン（.invalid はメールが届かない決まりの名前）
export const STAFF_EMAIL_DOMAIN = "staff.invalid";

export function staffEmail(username: string): string {
  return `${username}@${STAFF_EMAIL_DOMAIN}`;
}

// ログインID：半角の英小文字・数字・_ で3〜30文字（大文字で入れても小文字にそろえる）
export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, "ログインIDは、半角の英小文字・数字・_ で3〜30文字にしてください");

// 管理画面で指導担当者を登録するときの入力
export const newStaffSchema = z.object({
  username: usernameSchema,
  password: z
    .string()
    .min(8, "パスワードは8文字以上にしてください")
    .max(128, "パスワードは128文字以下にしてください"),
});
