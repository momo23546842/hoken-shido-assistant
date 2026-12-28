"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { newStaffSchema, staffEmail } from "@/lib/staff";

export function CreateStaffForm() {
  const router = useRouter();
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, setPending] = useState(false);

  async function handleCreate(formData: FormData) {
    setMessage(null);
    // フォームの入力は外から来るデータなので、Zod で確かめる
    const parsed = newStaffSchema.safeParse({
      username: formData.get("username"),
      password: formData.get("password"),
    });
    if (!parsed.success) {
      setMessage({ kind: "error", text: parsed.error.issues[0].message });
      return;
    }

    const { username, password } = parsed.data;
    setPending(true);
    // 役割を指定しないと、設定（lib/auth.ts）のとおり指導担当者（staff）になる
    const result = await authClient.admin.createUser({
      email: staffEmail(username),
      password,
      name: username,
      data: { username, displayUsername: username },
    });
    setPending(false);
    if (result.error) {
      setMessage({ kind: "error", text: "登録できませんでした。同じログインIDがすでにないか、確かめてください" });
      return;
    }
    setMessage({ kind: "ok", text: `「${username}」を登録しました` });
    router.refresh();
  }

  return (
    <form action={handleCreate} className="mt-6 space-y-4 rounded border border-zinc-200 p-4">
      <h3 className="font-bold">指導担当者を登録する</h3>
      <label className="block">
        <span className="text-sm font-medium">ログインID（半角の英小文字・数字・_ で3〜30文字）</span>
        <input name="username" autoComplete="off" className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
      </label>
      <label className="block">
        <span className="text-sm font-medium">パスワード（8文字以上）</span>
        <input name="password" type="password" autoComplete="new-password" className="mt-1 w-full rounded border border-zinc-300 px-3 py-2" />
      </label>
      {message && (
        <p role="alert" className={message.kind === "ok" ? "text-sm text-teal-700" : "text-sm text-red-600"}>
          {message.text}
        </p>
      )}
      <button type="submit" disabled={pending} className="rounded bg-teal-700 px-4 py-2 font-medium text-white disabled:opacity-50">
        登録
      </button>
    </form>
  );
}
