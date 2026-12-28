// ログイン・ログアウトなどの API を、Better Auth に任せる
import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

export const { GET, POST } = toNextJsHandler(auth);
