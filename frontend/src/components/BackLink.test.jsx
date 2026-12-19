import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import BackLink from "./BackLink.jsx";

// 複数画面で重複していた「戻る」リンクの統一部品。遷移先・表示文言と、
// 統一したスタイル用クラスが付くことを固定する（#662 品質強化の一環）。
describe("BackLink", () => {
  it("指定した遷移先へのリンクとして文言を表示する", () => {
    render(
      <MemoryRouter>
        <BackLink to="/camps">キャンプ一覧へ戻る</BackLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "キャンプ一覧へ戻る" });
    expect(link.getAttribute("href")).toBe("/camps");
  });

  it("統一スタイルのクラスが付く", () => {
    render(
      <MemoryRouter>
        <BackLink to="/">戻る</BackLink>
      </MemoryRouter>,
    );
    const link = screen.getByRole("link", { name: "戻る" });
    expect(link.className).toContain("link");
    expect(link.className).toContain("mb-4");
    expect(link.className).toContain("inline-block");
  });

  it("クエリ付きの遷移先もそのまま使う", () => {
    render(
      <MemoryRouter>
        <BackLink to="/items?campId=1">持ち物へ戻る</BackLink>
      </MemoryRouter>,
    );
    expect(screen.getByRole("link", { name: "持ち物へ戻る" }).getAttribute("href")).toBe(
      "/items?campId=1",
    );
  });
});
