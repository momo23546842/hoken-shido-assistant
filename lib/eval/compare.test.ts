import { describe, expect, it } from "vitest";
import type { ExtractedItem } from "../ai/schemas.ts";
import { compareCase, namesMatch, normalizeName, summarize, type ExpectedItem } from "./compare.ts";

// テスト用の項目を作る（必要なところだけ変える）
function food(overrides: Partial<ExtractedItem>): ExtractedItem {
  return {
    type: "food",
    status: "current",
    goalType: null,
    name: "ご飯",
    replaceTo: null,
    amountText: "茶碗1杯",
    count: 1,
    unit: "杯",
    meal: "夜",
    frequency: null,
    minutes: null,
    ...overrides,
  };
}

const expectedRice: ExpectedItem = {
  type: "food",
  status: "current",
  goal_type: "",
  name: "ご飯",
  replace_to: "",
  amount_text: "茶碗1杯＋おかわり1杯",
  count: 2,
  unit: "杯",
  meal: "夜",
  frequency: "",
};

describe("normalizeName", () => {
  it("かっこの中身と空白を除き、全角・半角をそろえる", () => {
    expect(normalizeName("食パン（6枚切り） ")).toBe("食パン");
  });
});

describe("namesMatch", () => {
  it("かっこの有無が違っても同じとみなす", () => {
    expect(namesMatch("食パン（6枚切り）", "食パン")).toBe(true);
  });
  it("違う食品は同じとみなさない", () => {
    expect(namesMatch("ご飯", "食パン")).toBe(false);
  });
});

describe("compareCase", () => {
  it("名前・種類・数が合えば、見つかって数も正しい", () => {
    const result = compareCase([expectedRice], [food({ count: 2 })]);
    expect(result.items[0].found).toBe(true);
    expect(result.items[0].amountCorrect).toBe(true);
    expect(result.extraCount).toBe(0);
  });

  it("数が違えば、見つかるが数はまちがい", () => {
    const result = compareCase([expectedRice], [food({ count: 1 })]);
    expect(result.items[0].found).toBe(true);
    expect(result.items[0].amountCorrect).toBe(false);
  });

  it("今か目標かが違えば、見つからない", () => {
    const result = compareCase([expectedRice], [food({ status: "goal", goalType: "stop", count: 2 })]);
    expect(result.items[0].found).toBe(false);
    expect(result.extraCount).toBe(1);
  });

  it("正解が空のとき、AIが何か読み取れば、余計な項目として数える", () => {
    const result = compareCase([], [food({})]);
    expect(result.items).toEqual([]);
    expect(result.extraCount).toBe(1);
  });

  it("量不明（null）の正解に、AIも null を返せば、数は正しい", () => {
    const expected: ExpectedItem = { ...expectedRice, amount_text: "量不明", count: null, unit: "" };
    const result = compareCase([expected], [food({ amountText: null, count: null, unit: null })]);
    expect(result.items[0].amountCorrect).toBe(true);
  });
});

describe("summarize", () => {
  it("全体の数を足し合わせる", () => {
    const a = compareCase([expectedRice], [food({ count: 2 })]);
    const b = compareCase([expectedRice], [food({ count: 1 }), food({ name: "みそ汁" })]);
    // 手計算：正解2項目、見つかった2、数が正しい1、余計な項目1
    expect(summarize([a, b])).toEqual({
      expectedTotal: 2,
      found: 2,
      amountCorrect: 1,
      goalTypeCorrect: 2,
      extraTotal: 1,
    });
  });
});
