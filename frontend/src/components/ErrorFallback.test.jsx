import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ErrorFallback from "./ErrorFallback.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

// 共有ErrorBoundaryの既定表示はBootstrap前提のため、daisyUI構成の本アプリでは
// renderFallbackで表示を差し替える（issue #582）。Bootstrap固有クラスが
// 混ざっていないことと、再読み込み操作が共有版のreloadへつながることを検証する。
const BOOTSTRAP_ONLY_CLASSES = [
  "d-flex",
  "flex-column",
  "justify-content-center",
  "align-items-center",
  "vh-100",
  "fw-bold",
  "text-muted",
];

function Bomb() {
  throw new Error("boom");
}

describe("ErrorFallback（issue #582）", () => {
  it("中央配置のdaisyUI/Tailwindクラスで表示し、Bootstrap固有クラスを使わない", () => {
    const { container } = render(<ErrorFallback reload={() => {}} />);
    expect(screen.getByText("エラーが発生しました")).toBeInTheDocument();
    const root = container.firstChild;
    expect(root.className).toContain("min-h-screen");
    expect(root.className).toContain("items-center");
    expect(root.className).toContain("justify-center");
    for (const cls of BOOTSTRAP_ONLY_CLASSES) {
      expect(root.className.split(" ")).not.toContain(cls);
    }
  });

  it("再読み込みボタンでreloadが呼ばれる", () => {
    const reload = vi.fn();
    render(<ErrorFallback reload={reload} />);
    fireEvent.click(screen.getByRole("button", { name: "再読み込み" }));
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it("ErrorBoundaryのrenderFallback経由で例外時に表示される", () => {
    const consoleErrorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});
    render(
      <ErrorBoundary
        renderFallback={({ reload }) => <ErrorFallback reload={reload} />}
      >
        <Bomb />
      </ErrorBoundary>
    );
    expect(screen.getByText("エラーが発生しました")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "再読み込み" })
    ).toBeInTheDocument();
    consoleErrorSpy.mockRestore();
  });
});
