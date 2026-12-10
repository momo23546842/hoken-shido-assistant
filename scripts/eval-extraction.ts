// 評価用データ（eval/cases.csv）を使って、AIの読み取りの正解率を測る
// 使い方：npm run eval:extraction -- <モデル名>
// 例：npm run eval:extraction -- openai/gpt-oss-20b
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { extractFromMemo } from "../lib/ai/extract.ts";
import type { ExtractedItem } from "../lib/ai/schemas.ts";
import { parseCsvWithHeader } from "../lib/eval/csv.ts";
import { compareCase, expectedItemsSchema, summarize, type CaseResult } from "../lib/eval/compare.ts";

// 無料枠の回数制限（1分に8000トークン）にかからないよう、1件ごとに25秒待つ
const WAIT_MS = 25000;
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const percent = (n: number, total: number) => (total === 0 ? "-" : `${Math.round((n / total) * 100)}%`);

async function main() {
  const modelId = process.argv[2];
  if (!modelId) {
    throw new Error("モデル名を指定してください。例：npm run eval:extraction -- openai/gpt-oss-20b");
  }

  const csv = await readFile(path.join(process.cwd(), "eval", "cases.csv"), "utf-8");
  const cases = parseCsvWithHeader(csv);
  // aiItems：AIが返した答えを全部残す（余計に読み取った項目の中身も、あとで見直せるように）
  const results: (CaseResult & { caseId: string; memo: string; error: string | null; aiItems: ExtractedItem[] })[] = [];

  for (const row of cases) {
    const expected = expectedItemsSchema.parse(JSON.parse(row.expected_json));
    try {
      const output = await extractFromMemo(row.memo, modelId);
      results.push({
        caseId: row.case_id,
        memo: row.memo,
        error: null,
        aiItems: output.items,
        ...compareCase(expected, output.items),
      });
      console.log(`${row.case_id}: OK`);
    } catch (error) {
      // 失敗した例も記録に残し、正解0として数える（握りつぶさない）
      const message = error instanceof Error ? error.message : String(error);
      results.push({ caseId: row.case_id, memo: row.memo, error: message, aiItems: [], ...compareCase(expected, []) });
      console.log(`${row.case_id}: エラー ${message}`);
    }
    await wait(WAIT_MS);
  }

  const s = summarize(results);
  const errors = results.filter((r) => r.error !== null).length;
  console.log("");
  console.log(`モデル：${modelId}`);
  console.log(`正解の項目の数：${s.expectedTotal}`);
  console.log(`見つけられた項目：${s.found}（${percent(s.found, s.expectedTotal)}）`);
  console.log(`数・時間まで正しい項目：${s.amountCorrect}（${percent(s.amountCorrect, s.expectedTotal)}）`);
  console.log(`目標の種類まで正しい項目：${s.goalTypeCorrect}（${percent(s.goalTypeCorrect, s.expectedTotal)}）`);
  console.log(`正解にない項目を読み取った数：${s.extraTotal}`);
  console.log(`エラーになった例：${errors} / ${results.length}`);

  // 結果をファイルに残す（あとで、まちがえた例を見直すため）
  const outDir = path.join(process.cwd(), "eval", "results");
  await mkdir(outDir, { recursive: true });
  const fileName = `${new Date().toISOString().slice(0, 10)}_${modelId.replace(/[^a-zA-Z0-9.-]/g, "_")}.json`;
  await writeFile(path.join(outDir, fileName), JSON.stringify({ modelId, summary: s, errors, results }, null, 2));
  console.log(`結果を eval/results/${fileName} に保存しました`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
