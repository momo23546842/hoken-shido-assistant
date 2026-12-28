import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  // もうログインしている人は、トップページへ
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) {
    redirect("/");
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-6">
      <div className="w-full max-w-sm rounded-lg border border-zinc-200 bg-white p-8">
        <p className="text-sm text-zinc-500">保健指導アシスタントアプリ</p>
        <h1 className="mt-1 text-2xl font-bold">ログイン</h1>
        <LoginForm />
      </div>
    </main>
  );
}
