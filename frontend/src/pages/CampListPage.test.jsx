import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import CampListPage from "./CampListPage.jsx";
import { api } from "../api/client.js";

vi.mock("../api/client.js", () => ({
  api: {
    listCamps: vi.fn(),
    createCamp: vi.fn(),
    updateCamp: vi.fn(),
    deleteCamp: vi.fn(),
  },
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <CampListPage />
    </MemoryRouter>
  );
}

describe("CampListPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.listCamps.mockResolvedValue([
      { campId: "1", name: "夏キャンプ", vehicleType: "car", date: "2026-08-01" },
    ]);
  });

  it("キャンプ一覧を表示する", async () => {
    renderPage();
    expect(await screen.findByText("夏キャンプ（車）")).toBeInTheDocument();
  });

  it("作成フォームの入力欄にラベルが付いている（issue #580）", async () => {
    renderPage();
    await screen.findByText("夏キャンプ（車）");
    expect(screen.getByLabelText("キャンプ名")).toBeInTheDocument();
    expect(screen.getByLabelText("開催日")).toBeInTheDocument();
    expect(screen.getByLabelText("移動手段")).toBeInTheDocument();
  });

  it("検索でキャンプ名に合うものだけを表示する（issue #569）", async () => {
    const user = userEvent.setup();
    api.listCamps.mockResolvedValue([
      { campId: "1", name: "夏キャンプ", vehicleType: "car", date: "2026-08-01" },
      { campId: "2", name: "冬キャンプ", vehicleType: "bike", date: "2026-12-01" },
    ]);
    renderPage();
    await screen.findByText("夏キャンプ（車）");

    await user.type(screen.getByLabelText("キャンプを検索"), "冬");

    expect(screen.queryByText("夏キャンプ（車）")).not.toBeInTheDocument();
    expect(screen.getByText("冬キャンプ（バイク）")).toBeInTheDocument();
  });

  it("フォーム送信でキャンプを作成し、一覧を再取得する", async () => {
    const user = userEvent.setup();
    api.createCamp.mockResolvedValue({ campId: "2", name: "冬キャンプ" });
    renderPage();
    await screen.findByText("夏キャンプ（車）");

    await user.type(screen.getByPlaceholderText("キャンプ名"), "冬キャンプ");
    await user.click(screen.getByRole("button", { name: "キャンプを作成" }));

    await waitFor(() => {
      expect(api.createCamp).toHaveBeenCalledWith(
        expect.objectContaining({ name: "冬キャンプ", vehicleType: "car" })
      );
    });
    expect(api.listCamps).toHaveBeenCalledTimes(2);
  });

  it("削除ボタンでキャンプを削除する", async () => {
    const user = userEvent.setup();
    api.deleteCamp.mockResolvedValue(null);
    renderPage();
    await screen.findByText("夏キャンプ（車）");

    await user.click(screen.getByRole("button", { name: "夏キャンプを削除" }));
    // 確認ダイアログで確定するまで削除しない（issue #566）
    expect(api.deleteCamp).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "削除する" }));

    await waitFor(() => {
      expect(api.deleteCamp).toHaveBeenCalledWith("1");
    });
  });

  it("削除の確認でキャンセルすると削除しない", async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText("夏キャンプ（車）");

    await user.click(screen.getByRole("button", { name: "夏キャンプを削除" }));
    await user.click(screen.getByRole("button", { name: "キャンセル" }));

    expect(api.deleteCamp).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("編集ボタンでフォームに切り替わり、保存でupdateCampを呼ぶ", async () => {
    const user = userEvent.setup();
    api.updateCamp.mockResolvedValue({});
    renderPage();
    await screen.findByText("夏キャンプ（車）");

    const campRow = screen.getByText("夏キャンプ（車）").closest("li");
    await user.click(within(campRow).getByRole("button", { name: "夏キャンプを編集" }));

    const nameInput = screen.getByDisplayValue("夏キャンプ");
    await user.clear(nameInput);
    await user.type(nameInput, "夏キャンプ改");
    await user.click(screen.getByRole("button", { name: "保存" }));

    await waitFor(() => {
      expect(api.updateCamp).toHaveBeenCalledWith("1", {
        name: "夏キャンプ改",
        date: "2026-08-01",
        vehicleType: "car",
      });
    });
  });
});
