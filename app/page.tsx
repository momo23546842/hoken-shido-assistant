import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="text-2xl font-bold">保健指導アシスタントアプリ</h1>
      {/* ログイン状態は開いた人ごとにちがうので、Suspense の中で読む */}
      <Suspense fallback={<p className="mt-4 text-zinc-500">読みこみ中…</p>}>
        <CurrentUser />
      </Suspense>
      <p className="mt-2 text-sm text-zinc-500">面談画面は、これから作ります</p>
    </main>
  );
}

// ログインしている人を表示する。ログインしていなければ、ログイン画面へ
async function CurrentUser() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const user = session.user;
  const who = user.isAnonymous ? "ゲスト" : `${user.displayUsername ?? user.username ?? user.name} さん`;

  return (
    <div className="mt-4">
      <p>{who}としてログインしています</p>
      {user.role === "admin" && (
        <p className="mt-2">
          <Link href="/admin" className="text-teal-700 underline">
            管理画面へ
          </Link>
        </p>
      )}
      <div className="mt-6">
        <LogoutButton />
      </div>
    </div>
  );
}
