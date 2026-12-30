// データベースにつなぐときの設定を作る
// 本番（AWS）では、AWS の証明書で「相手が本物のサーバーか」を確かめてつなぐ
import { readFileSync } from "node:fs";
import path from "node:path";

// pg に渡す設定のうち、このアプリで使う部分だけ
export type DbPoolConfig = {
  connectionString: string;
  ssl?: { ca: string };
};

// 住所と証明書から、pg に渡す設定を作る（ファイルを読まない純粋な関数なので、テストしやすい）
export function buildPoolConfig(url: string, ca?: string): DbPoolConfig {
  if (!ca) {
    // 手元の Docker など、証明書を使わないとき
    return { connectionString: url };
  }
  // 住所に sslmode があると、pg はここで渡す証明書の設定を上書きしてしまう。
  // 黙って安全でないつなぎ方にならないよう、エラーで止める
  if (new URL(url).searchParams.has("sslmode")) {
    throw new Error(
      "DATABASE_SSL_CA_PATH を使うときは、DATABASE_URL に sslmode を書かないでください",
    );
  }
  // ca を渡すと、暗号化して、相手の証明書もこの ca で確かめる
  return { connectionString: url, ssl: { ca } };
}

// 環境変数から設定を作る。DATABASE_SSL_CA_PATH があるときだけ証明書を読む
export function poolConfigFromEnv(): DbPoolConfig {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL が設定されていません（.env を確認してください）");
  }
  const caPath = process.env.DATABASE_SSL_CA_PATH;
  const ca = caPath ? readFileSync(path.join(process.cwd(), caPath), "utf8") : undefined;
  return buildPoolConfig(url, ca);
}
