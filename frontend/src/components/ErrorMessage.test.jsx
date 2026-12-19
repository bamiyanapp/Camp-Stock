import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ErrorMessage from "./ErrorMessage.jsx";

// 複数画面で使うエラー表示部品。エラーが無ければ何も出さず、
// あれば読み上げ対象（role="alert"）として文言を表示することを固定する（#662）。
describe("ErrorMessage", () => {
  it("エラーが無ければ何も表示しない", () => {
    const { container } = render(<ErrorMessage error={null} />);
    expect(container.firstChild).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("空文字のエラーでも何も表示しない", () => {
    const { container } = render(<ErrorMessage error="" />);
    expect(container.firstChild).toBeNull();
  });

  it("エラーをalertとして既定のクラスで表示する", () => {
    render(<ErrorMessage error="保存に失敗しました" />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("保存に失敗しました");
    expect(alert.className).toContain("mb-4");
    expect(alert.className).toContain("text-error");
  });

  it("classNameを指定したらそちらを使う", () => {
    render(<ErrorMessage error="読み込みに失敗しました" className="text-error" />);
    const alert = screen.getByRole("alert");
    expect(alert.className).toBe("text-error");
  });
});
