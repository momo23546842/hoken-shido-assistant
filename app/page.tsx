import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export default async function Home() {
  // ログインしていない人は、ログイン画面へ
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/login");
  }

  const user = session.user;
  const who = user.isAnonymous ? "ゲスト" : `${user.displayUsername ?? user.username ?? user.name} さん`;

  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="text-2xl font-bold">保健指導アシスタントアプリ</h1>
      <p className="mt-4">{who}としてログインしています</p>
      <p className="mt-2 text-sm text-zinc-500">面談画面は、これから作ります</p>
      <div className="mt-6">
        <LogoutButton />
      </div>
    </main>
  );
}
