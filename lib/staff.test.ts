import { describe, expect, it } from "vitest";
import { newStaffSchema, staffEmail, usernameSchema } from "./staff";

describe("staffEmail", () => {
  it("ログインIDに、実在しないドメインをつける", () => {
    expect(staffEmail("tanaka")).toBe("tanaka@staff.invalid");
  });
});

describe("usernameSchema", () => {
  it("前後の空白を消して、小文字にそろえる", () => {
    expect(usernameSchema.parse(" Tanaka_01 ")).toBe("tanaka_01");
  });

  it("3文字と30文字は通る", () => {
    expect(usernameSchema.safeParse("abc").success).toBe(true);
    expect(usernameSchema.safeParse("a".repeat(30)).success).toBe(true);
  });

  it("2文字と31文字はエラーになる", () => {
    expect(usernameSchema.safeParse("ab").success).toBe(false);
    expect(usernameSchema.safeParse("a".repeat(31)).success).toBe(false);
  });

  it("日本語と記号（-）はエラーになる", () => {
    expect(usernameSchema.safeParse("たなか").success).toBe(false);
    expect(usernameSchema.safeParse("tanaka-01").success).toBe(false);
  });
});

describe("newStaffSchema", () => {
  it("パスワードは7文字だとエラーで、8文字なら通る", () => {
    expect(newStaffSchema.safeParse({ username: "tanaka", password: "1234567" }).success).toBe(false);
    expect(newStaffSchema.safeParse({ username: "tanaka", password: "12345678" }).success).toBe(true);
  });
});
