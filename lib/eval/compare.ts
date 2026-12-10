// AIの答えと、評価用データの正解を比べる
import { z } from "zod";
import type { ExtractedItem } from "../ai/schemas.ts";

// 評価用データ（eval/cases.csv の expected_json）の1項目の形
const expectedFoodSchema = z.object({
  type: z.literal("food"),
  status: z.enum(["current", "goal"]),
  goal_type: z.string(),
  name: z.string(),
  replace_to: z.string(),
  amount_text: z.string(),
  count: z.number().nullable(),
  unit: z.string(),
  meal: z.string(),
  frequency: z.string(),
});
const expectedExerciseSchema = z.object({
  type: z.literal("exercise"),
  status: z.enum(["current", "goal"]),
  name: z.string(),
  minutes: z.number(),
  frequency: z.string(),
});
export const expectedItemsSchema = z.array(z.discriminatedUnion("type", [expectedFoodSchema, expectedExerciseSchema]));
export type ExpectedItem = z.infer<typeof expectedItemsSchema>[number];

// 名前を比べやすくする：全角・半角をそろえ、空白とかっこの中身を除く
export function normalizeName(name: string): string {
  return name
    .normalize("NFKC")
    .replace(/\(.*?\)/g, "")
    .replace(/\s/g, "");
}

// 名前が同じとみなすか：そろえたあと、同じか、どちらかがもう一方を含めば同じとみなす
// 例：「食パン（6枚切り）」と「食パン」は同じ
export function namesMatch(expected: string, actual: string): boolean {
  const a = normalizeName(expected);
  const b = normalizeName(actual);
  if (a === "" || b === "") return false;
  return a === b || a.includes(b) || b.includes(a);
}

export type ItemResult = {
  expected: ExpectedItem;
  actual: ExtractedItem | null;
  // 名前・種類・今か目標かが合って、対応する項目が見つかったか
  found: boolean;
  // 数（食事）または時間（運動）が正解と同じか
  amountCorrect: boolean;
  // 目標の種類（やめる・置きかえる）が正解と同じか（食事のときだけ）
  goalTypeCorrect: boolean;
};

export type CaseResult = {
  items: ItemResult[];
  // 正解にない項目をAIが読み取った数
  extraCount: number;
};

function goalTypeOf(expected: ExpectedItem): ExtractedItem["goalType"] {
  if (expected.type !== "food" || expected.goal_type === "") return null;
  return expected.goal_type === "stop" || expected.goal_type === "replace" ? expected.goal_type : null;
}

export function compareCase(expected: ExpectedItem[], actual: ExtractedItem[]): CaseResult {
  const used = new Set<number>();
  const items = expected.map((exp): ItemResult => {
    const index = actual.findIndex(
      (act, i) => !used.has(i) && act.type === exp.type && act.status === exp.status && namesMatch(exp.name, act.name),
    );
    if (index === -1) {
      return { expected: exp, actual: null, found: false, amountCorrect: false, goalTypeCorrect: false };
    }
    used.add(index);
    const act = actual[index];
    const amountCorrect = exp.type === "food" ? act.count === exp.count : act.minutes === exp.minutes;
    const goalTypeCorrect = act.goalType === goalTypeOf(exp);
    return { expected: exp, actual: act, found: true, amountCorrect, goalTypeCorrect };
  });
  return { items, extraCount: actual.length - used.size };
}

export type Summary = {
  expectedTotal: number;
  found: number;
  amountCorrect: number;
  goalTypeCorrect: number;
  extraTotal: number;
};

export function summarize(results: CaseResult[]): Summary {
  const all = results.flatMap((r) => r.items);
  return {
    expectedTotal: all.length,
    found: all.filter((i) => i.found).length,
    amountCorrect: all.filter((i) => i.found && i.amountCorrect).length,
    goalTypeCorrect: all.filter((i) => i.found && i.goalTypeCorrect).length,
    extraTotal: results.reduce((sum, r) => sum + r.extraCount, 0),
  };
}
