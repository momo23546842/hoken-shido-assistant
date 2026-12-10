import { describe, expect, it } from "vitest";
import { parseCsv, parseCsvWithHeader } from "./csv.ts";

describe("parseCsv", () => {
  it("カンマで区切る", () => {
    expect(parseCsv("a,b\n1,2\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("ダブルクォートの中のカンマと改行は、区切りにしない", () => {
    expect(parseCsv('a,"b,c\nd"\n')).toEqual([["a", "b,c\nd"]]);
  });

  it('"" は " 1文字として読む', () => {
    expect(parseCsv('"say ""hi"""\n')).toEqual([['say "hi"']]);
  });

  it("CRLF の改行も読める", () => {
    expect(parseCsv("a,b\r\n1,2\r\n")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });

  it("最後に改行がなくても、最後の行を読む", () => {
    expect(parseCsv("a,b\n1,2")).toEqual([
      ["a", "b"],
      ["1", "2"],
    ]);
  });
});

describe("parseCsvWithHeader", () => {
  it("1行目を見出しにする", () => {
    expect(parseCsvWithHeader("id,memo\nC01,朝：パン\n")).toEqual([{ id: "C01", memo: "朝：パン" }]);
  });
});
