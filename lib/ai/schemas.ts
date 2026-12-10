// AIに返してもらう答えの形（Zodで決める）
// Groq の strict モードに合わせて、すべての項目を必須にし、ない値は null で表す。
import { z } from "zod";

export const extractedItemSchema = z.object({
  // 食事か運動か
  type: z.enum(["food", "exercise"]),
  // 今の生活か、目標（これからやる予定を含む）か
  status: z.enum(["current", "goal"]),
  // 食事の目標のときだけ：やめる / 置きかえる
  goalType: z.enum(["stop", "replace"]).nullable(),
  // 食品名・運動の名前（メモの言葉に近い形）
  name: z.string(),
  // 置きかえる目標のときだけ：置きかえ先の食品名
  replaceTo: z.string().nullable(),
  // 食事の量の、メモでの言い方（「茶碗1杯」など）。書いていなければ null
  amountText: z.string().nullable(),
  // 食事の数（2杯なら2）。量が書いていなければ null
  count: z.number().nullable(),
  // 数の単位（杯、個、枚など）
  unit: z.string().nullable(),
  // 朝 / 昼 / 夜 / 間食
  meal: z.enum(["朝", "昼", "夜", "間食"]).nullable(),
  // 頻度の、メモでの言い方（「毎日」「平日」「週3回」など）。書いていなければ null
  frequency: z.string().nullable(),
  // 運動の1回の時間（分）。食事のときは null
  minutes: z.number().nullable(),
});

export const extractionResultSchema = z.object({
  items: z.array(extractedItemSchema),
});

export type ExtractedItem = z.infer<typeof extractedItemSchema>;
export type ExtractionResult = z.infer<typeof extractionResultSchema>;
