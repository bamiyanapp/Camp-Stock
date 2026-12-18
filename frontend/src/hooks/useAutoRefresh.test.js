import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useAutoRefresh } from "./useAutoRefresh.js";

function setVisibility(state) {
  Object.defineProperty(document, "visibilityState", {
    value: state,
    configurable: true,
  });
  document.dispatchEvent(new Event("visibilitychange"));
}

describe("useAutoRefresh（issue #579）", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setVisibility("visible");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("表示中は一定間隔でcallbackを呼ぶ", () => {
    const callback = vi.fn();
    renderHook(() => useAutoRefresh(callback, { intervalMs: 30000 }));
    act(() => vi.advanceTimersByTime(30000));
    expect(callback).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(30000));
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("非表示の間はタイマーが進んでも呼ばれず、再表示で呼ばれる", () => {
    const callback = vi.fn();
    renderHook(() => useAutoRefresh(callback, { intervalMs: 30000 }));
    act(() => setVisibility("hidden"));
    act(() => vi.advanceTimersByTime(90000));
    expect(callback).not.toHaveBeenCalled();
    act(() => setVisibility("visible"));
    expect(callback).toHaveBeenCalledTimes(1);
    act(() => vi.advanceTimersByTime(30000));
    expect(callback).toHaveBeenCalledTimes(2);
  });

  it("アンマウント時にリスナーとタイマーが解除される", () => {
    const callback = vi.fn();
    const { unmount } = renderHook(() =>
      useAutoRefresh(callback, { intervalMs: 30000 })
    );
    unmount();
    act(() => vi.advanceTimersByTime(60000));
    act(() => setVisibility("visible"));
    expect(callback).not.toHaveBeenCalled();
  });
});
