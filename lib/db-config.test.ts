import { describe, expect, it } from "vitest";
import { buildPoolConfig } from "./db-config";

// テスト用の架空の住所と証明書（本物の値ではない）
const url = "postgresql://user:p%40ss@db.example.test:5432/hoken";
const ca = "-----BEGIN CERTIFICATE-----\nTEST\n-----END CERTIFICATE-----\n";

describe("buildPoolConfig", () => {
  it("証明書がないときは、住所だけの設定になる（手元の Docker 用）", () => {
    expect(buildPoolConfig(url)).toEqual({ connectionString: url });
  });

  it("証明書があるときは、ssl に証明書が入る", () => {
    expect(buildPoolConfig(url, ca)).toEqual({ connectionString: url, ssl: { ca } });
  });

  it("証明書があり、住所に sslmode もあるときは、エラーで止まる", () => {
    expect(() => buildPoolConfig(`${url}?sslmode=require`, ca)).toThrow(
      "DATABASE_URL に sslmode を書かないでください",
    );
  });

  it("住所の中身（記号を含むパスワードなど）は変わらない", () => {
    expect(buildPoolConfig(url, ca).connectionString).toBe(url);
  });
});
