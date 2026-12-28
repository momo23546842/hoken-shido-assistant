"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";
import { authClient } from "@/lib/auth-client";

// フォームの入力は外から来るデータなので、Zod で確かめる
const loginSchema = z.object({
  username: z.string().trim().min(1, "ログインIDを入れてください"),
  password: z.string().min(1, "パスワードを入れてください"),
});

export function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleLogin(formData: FormData) {
    setError(null);
    const parsed = loginSchema.safeParse({
      username: formData.get("username"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0].message);
      return;
    }

    setPending(true);
    const result = await authClient.signIn.username(parsed.data);
    setPending(false);
    if (result.error) {
      // どちらがちがうかは教えない（他人のログインIDを探されないため）
      setError("ログインIDかパスワードがちがいます");
      return;
    }
    router.push("/");
    router.refresh();
  }

  async function handleGuest() {
    setError(null);
    setPending(true);
    const result = await authClient.signIn.anonymous();
    setPending(false);
    if (result.error) {
      setError("ゲストログインできませんでした。時間をおいて、もう一度試してください");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      <form action={handleLogin} className="space-y-4">
        <label className="block">
          <span className="text-sm font-medium">ログインID</span>
          <input name="username" autoComplete="username" className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">パスワード</span>
          <input name="password" type="password" autoComplete="current-password" className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
        </label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={pending} className="w-full rounded bg-teal-700 py-2 font-medium text-white disabled:opacity-50">
          ログイン
        </button>
      </form>

      <div className="border-t border-zinc-200 pt-6">
        <button type="button" onClick={handleGuest} disabled={pending} className="w-full rounded border border-teal-700 py-2 font-medium text-teal-700 disabled:opacity-50">
          ゲストログイン（登録なしで試す）
        </button>
        <p className="mt-2 text-xs text-zinc-500">ゲストログインでは、架空のデータだけを使います</p>
      </div>
    </div>
  );
}
