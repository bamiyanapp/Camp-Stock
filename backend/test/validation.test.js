import { describe, it, expect } from "vitest";
import {
  requireObject,
  requireString,
  optionalString,
  optionalDate,
  requireBoolean,
  optionalBoolean,
} from "../src/lib/validation.js";
import { ValidationError } from "../src/lib/errors.js";

describe("validation", () => {
  it("requireObjectはプレーンオブジェクトだけを通す", () => {
    expect(requireObject({ a: 1 })).toEqual({ a: 1 });
    for (const bad of [null, [], "text", 42, undefined]) {
      expect(() => requireObject(bad)).toThrow(ValidationError);
    }
  });

  it("requireStringはtrimし、上限ちょうどを通して上限+1を弾く", () => {
    expect(requireString("  テント ", "name", { max: 100 })).toBe("テント");
    expect(requireString("あ".repeat(100), "name", { max: 100 })).toHaveLength(100);
    expect(() => requireString("あ".repeat(101), "name", { max: 100 })).toThrow(
      ValidationError
    );
    for (const bad of ["", "   ", 42, null, undefined, {}]) {
      expect(() => requireString(bad, "name", { max: 100 })).toThrow(ValidationError);
    }
  });

  it("optionalStringは省略・null・空文字をnullにし、型違いと上限超過を弾く", () => {
    expect(optionalString(undefined, "notes", { max: 1000 })).toBeNull();
    expect(optionalString(null, "notes", { max: 1000 })).toBeNull();
    expect(optionalString("", "notes", { max: 1000 })).toBeNull();
    expect(optionalString(" メモ ", "notes", { max: 1000 })).toBe("メモ");
    expect(() => optionalString({ text: "x" }, "notes", { max: 1000 })).toThrow(
      ValidationError
    );
    expect(() => optionalString(["x"], "notes", { max: 1000 })).toThrow(ValidationError);
    expect(() => optionalString("あ".repeat(1001), "notes", { max: 1000 })).toThrow(
      ValidationError
    );
  });

  it("optionalDateは実在するYYYY-MM-DDだけを通す", () => {
    expect(optionalDate(undefined, "date")).toBeNull();
    expect(optionalDate("", "date")).toBeNull();
    expect(optionalDate("2026-12-20", "date")).toBe("2026-12-20");
    for (const bad of ["2026-02-30", "2026/12/20", "tomorrow", 20261220, {}]) {
      expect(() => optionalDate(bad, "date")).toThrow(ValidationError);
    }
  });

  it("requireBoolean / optionalBooleanは真偽値以外を弾く", () => {
    expect(requireBoolean(true, "packed")).toBe(true);
    expect(() => requireBoolean("yes", "packed")).toThrow(ValidationError);
    expect(optionalBoolean(undefined, "defaultUsedForCar", true)).toBe(true);
    expect(optionalBoolean(false, "defaultUsedForCar", true)).toBe(false);
    expect(() => optionalBoolean("true", "defaultUsedForCar", true)).toThrow(
      ValidationError
    );
  });
});
