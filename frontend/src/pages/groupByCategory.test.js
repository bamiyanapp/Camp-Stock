import { describe, it, expect } from "vitest";
import { groupByCategory } from "./groupByCategory.js";

describe("groupByCategory", () => {
  it("区分ごとにまとめ、区分と持ち物の並びは入力の順を保つ", () => {
    const tent = { itemId: "1", category: "住" };
    const stove = { itemId: "2", category: "調理" };
    const mat = { itemId: "3", category: "住" };

    expect(groupByCategory([tent, stove, mat])).toEqual([
      ["住", [tent, mat]],
      ["調理", [stove]],
    ]);
  });

  it("持ち物が無ければ空の配列を返す", () => {
    expect(groupByCategory([])).toEqual([]);
  });
});
