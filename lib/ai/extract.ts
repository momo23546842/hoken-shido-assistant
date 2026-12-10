// 面談メモを Groq に送り、読み取った項目を受け取る
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createGroq } from "@ai-sdk/groq";
import { generateText, Output } from "ai";
import { extractionResultSchema, type ExtractionResult } from "./schemas.ts";

// APIキーは .env の LLM_API_KEY から読む（コードには書かない）
function getApiKey(): string {
  const apiKey = process.env.LLM_API_KEY;
  if (!apiKey) {
    throw new Error("LLM_API_KEY が設定されていません。.env を確認してください");
  }
  return apiKey;
}

// プロンプトは lib/ai/prompts/ のファイルから読む
async function loadPrompt(name: string): Promise<string> {
  const filePath = path.join(process.cwd(), "lib", "ai", "prompts", `${name}.md`);
  return readFile(filePath, "utf-8");
}

export async function extractFromMemo(memo: string, modelId: string): Promise<ExtractionResult> {
  const groq = createGroq({ apiKey: getApiKey() });
  const system = await loadPrompt("extract");

  const { output } = await generateText({
    model: groq(modelId),
    system,
    prompt: memo,
    // 毎回できるだけ同じ答えになるように、ばらつきを0にする
    temperature: 0,
    // 答えの形を Zod で決め、返ってきた答えもこの形で確かめる
    output: Output.object({ schema: extractionResultSchema }),
    providerOptions: {
      groq: { structuredOutputs: true, strictJsonSchema: true },
    },
  });

  return output;
}
