import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CreateStaffForm } from "./create-staff-form";

export default function AdminPage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <Link href="/" className="text-sm text-teal-700 underline">
        トップページへ
      </Link>
      <h1 className="mt-2 text-2xl font-bold">管理</h1>
      {/* ログイン状態は開いた人ごとにちがうので、Suspense の中で読む */}
      <Suspense fallback={<p className="mt-4 text-zinc-500">読みこみ中…</p>}>
        <AdminContent />
      </Suspense>
    </main>
  );
}

// 管理者だけが見られる中身
async function AdminContent() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }
  if (session.user.role !== "admin") {
    redirect("/");
  }

  // ゲストは一覧に出さない
  const users = await prisma.user.findMany({
    where: { OR: [{ isAnonymous: false }, { isAnonymous: null }] },
    orderBy: { createdAt: "asc" },
    select: { id: true, username: true, role: true, createdAt: true },
  });

  return (
    <section className="mt-6">
      <h2 className="text-lg font-bold">指導担当者</h2>
      <table className="mt-3 w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-300 text-left">
            <th className="py-2">ログインID</th>
            <th className="py-2">役割</th>
            <th className="py-2">登録した日</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id} className="border-b border-zinc-200">
              <td className="py-2">{user.username}</td>
              <td className="py-2">{user.role === "admin" ? "管理者" : "指導担当者"}</td>
              <td className="py-2">{user.createdAt.toLocaleDateString("ja-JP")}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <CreateStaffForm />
    </section>
  );
}
