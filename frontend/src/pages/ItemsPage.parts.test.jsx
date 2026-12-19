import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, renderHook, screen } from "@testing-library/react";
import { CategorySelect, DefaultUsedSummary, isDefaultUsed, NEW_CATEGORY_OPTION, useUniqueCategories } from "./ItemsPage.parts.jsx";

// 持ち物マスタの既定値引き継ぎ（issue #221）とジャンル選択の部品。
// 既存データでフィールド未設定のものは「持っていく」扱いを維持することが要。
describe("ItemsPage.parts", () => {
  it("isDefaultUsedは未設定・nullをtrue、falseだけをfalseにする", () => {
    expect(isDefaultUsed(undefined)).toBe(true);
    expect(isDefaultUsed(null)).toBe(true);
    expect(isDefaultUsed(true)).toBe(true);
    expect(isDefaultUsed(false)).toBe(false);
  });

  it("useUniqueCategoriesは重複を除いて並べる", () => {
    const items = [{ category: "住" }, { category: "調理" }, { category: "住" }, { category: "衣類" }];
    const { result } = renderHook(() => useUniqueCategories(items));
    expect(result.current).toHaveLength(3);
    expect(new Set(result.current)).toEqual(new Set(["住", "調理", "衣類"]));
    expect(result.current).toEqual([...result.current].sort((a, b) => a.localeCompare(b, "ja")));
  });

  it("DefaultUsedSummaryは対象の移動手段だけを表示し、未設定は持っていく扱いにする", () => {
    const { rerender } = render(<DefaultUsedSummary item={{ vehicleType: "car", defaultUsedForBike: false }} />);
    expect(screen.getByText("既定: 車=持っていく")).toBeInTheDocument();
    rerender(<DefaultUsedSummary item={{ vehicleType: "both", defaultUsedForCar: false }} />);
    expect(screen.getByText("既定: 車=持っていかない / バイク=持っていく")).toBeInTheDocument();
  });

  it("CategorySelectは新しい区分を選んだときだけ入力欄を出し、変更を伝える", () => {
    const onSelectionChange = vi.fn();
    const onNewCategoryChange = vi.fn();
    const { rerender } = render(
      <CategorySelect uniqueCategories={["調理"]} selection="調理" onSelectionChange={onSelectionChange} newCategory="" onNewCategoryChange={onNewCategoryChange} />,
    );
    expect(screen.queryByLabelText("新しいジャンル")).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("ジャンル"), { target: { value: NEW_CATEGORY_OPTION } });
    expect(onSelectionChange).toHaveBeenCalledWith(NEW_CATEGORY_OPTION);
    rerender(
      <CategorySelect uniqueCategories={["調理"]} selection={NEW_CATEGORY_OPTION} onSelectionChange={onSelectionChange} newCategory="" onNewCategoryChange={onNewCategoryChange} />,
    );
    const input = screen.getByLabelText("新しいジャンル");
    expect(input).toBeRequired();
    expect(input).toHaveAttribute("maxlength", "50");
    fireEvent.change(input, { target: { value: "住" } });
    expect(onNewCategoryChange).toHaveBeenCalledWith("住");
  });
});
