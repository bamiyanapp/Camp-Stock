import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ItemsPage from "./ItemsPage.jsx";
import { api } from "../api/client.js";

vi.mock("../api/client.js", () => ({
  api: {
    listItems: vi.fn(),
    createItem: vi.fn(),
    updateItem: vi.fn(),
    deleteItem: vi.fn(),
  },
}));

describe("ItemsPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.listItems.mockResolvedValue([
      { itemId: "1", name: "テント", category: "住", vehicleType: "car" },
      { itemId: "2", name: "タンクバッグ", category: "携帯品", vehicleType: "bike" },
      { itemId: "3", name: "さいふ", category: "携帯品", vehicleType: "both" },
    ]);
  });

  it("持ち物マスタ一覧を表示する", async () => {
    render(<ItemsPage />);
    expect(await screen.findByText("テント")).toBeInTheDocument();
    const tentRow = screen.getByText("テント").closest("li");
    expect(within(tentRow).getByText("住")).toBeInTheDocument();
  });

  it("フォーム送信で持ち物マスタを作成する（新しい区分を追加）", async () => {
    const user = userEvent.setup();
    api.createItem.mockResolvedValue({ itemId: "4", name: "ランタン" });
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.type(screen.getByPlaceholderText("品名"), "ランタン");
    await user.type(
      screen.getByPlaceholderText("ジャンル（例: 調理、住、衣類）"),
      "キャンプ"
    );
    await user.click(screen.getByRole("button", { name: "持ち物を追加" }));

    await waitFor(() => {
      expect(api.createItem).toHaveBeenCalledWith({
        name: "ランタン",
        emoji: "",
        category: "キャンプ",
        vehicleType: "both",
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("絵文字を入力して持ち物マスタを作成する", async () => {
    const user = userEvent.setup();
    api.createItem.mockResolvedValue({ itemId: "4", name: "ランタン" });
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.type(screen.getByPlaceholderText("品名"), "ランタン");
    await user.type(screen.getByLabelText("絵文字"), "🏮");
    await user.type(
      screen.getByPlaceholderText("ジャンル（例: 調理、住、衣類）"),
      "キャンプ"
    );
    await user.click(screen.getByRole("button", { name: "持ち物を追加" }));

    await waitFor(() => {
      expect(api.createItem).toHaveBeenCalledWith({
        name: "ランタン",
        emoji: "🏮",
        category: "キャンプ",
        vehicleType: "both",
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("絵文字が設定された持ち物は、一覧で品名とともに表示される", async () => {
    api.listItems.mockResolvedValue([
      { itemId: "1", name: "テント", emoji: "⛺", category: "住", vehicleType: "car" },
    ]);
    render(<ItemsPage />);
    await screen.findByText("テント");
    expect(screen.getByText("⛺")).toBeInTheDocument();
  });

  it("絵文字が未設定の持ち物は、品名のみ表示される（表示崩れなし）", async () => {
    render(<ItemsPage />);
    const tentRow = await screen.findByText("テント");
    expect(tentRow.closest("li")).toBeInTheDocument();
  });

  it("既存の区分をセレクトで選ぶと、新規区分入力欄は表示されずその区分で作成される", async () => {
    const user = userEvent.setup();
    api.createItem.mockResolvedValue({ itemId: "4", name: "ランタン" });
    render(<ItemsPage />);
    await screen.findByText("テント");

    const createForm = screen.getByPlaceholderText("品名").closest("form");
    const [categorySelect] = within(createForm).getAllByRole("combobox");
    await user.selectOptions(categorySelect, "住");

    expect(
      within(createForm).queryByPlaceholderText("ジャンル（例: 調理、住、衣類）")
    ).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("品名"), "ランタン");
    await user.click(screen.getByRole("button", { name: "持ち物を追加" }));

    await waitFor(() => {
      expect(api.createItem).toHaveBeenCalledWith({
        name: "ランタン",
        emoji: "",
        category: "住",
        vehicleType: "both",
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("削除ボタンで持ち物マスタを削除する", async () => {
    const user = userEvent.setup();
    api.deleteItem.mockResolvedValue(null);
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.click(screen.getByRole("button", { name: "テントを削除" }));
    expect(api.deleteItem).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "削除する" }));

    await waitFor(() => {
      expect(api.deleteItem).toHaveBeenCalledWith("1");
    });
  });

  it("編集ボタンでフォームに切り替わり、保存でupdateItemを呼ぶ", async () => {
    const user = userEvent.setup();
    api.updateItem.mockResolvedValue({});
    render(<ItemsPage />);
    await screen.findByText("テント");

    const tentRow = screen.getByText("テント").closest("li");
    await user.click(within(tentRow).getByRole("button", { name: "テントを編集" }));

    const nameInput = screen.getByDisplayValue("テント");
    await user.clear(nameInput);
    await user.type(nameInput, "ティピーテント");
    await user.click(screen.getByRole("button", { name: "保存" }));

    await waitFor(() => {
      expect(api.updateItem).toHaveBeenCalledWith("1", {
        name: "ティピーテント",
        emoji: "",
        category: "住",
        vehicleType: "car",
        storageLocation: undefined,
        notes: undefined,
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("編集フォームで既存の区分に変更でき、その区分でupdateItemを呼ぶ", async () => {
    const user = userEvent.setup();
    api.updateItem.mockResolvedValue({});
    render(<ItemsPage />);
    await screen.findByText("テント");

    const tentRow = screen.getByText("テント").closest("li");
    await user.click(within(tentRow).getByRole("button", { name: "テントを編集" }));

    const editForm = screen.getByDisplayValue("テント").closest("form");
    const [categorySelect] = within(editForm).getAllByRole("combobox");
    expect(categorySelect).toHaveValue("住");
    await user.selectOptions(categorySelect, "携帯品");
    await user.click(screen.getByRole("button", { name: "保存" }));

    await waitFor(() => {
      expect(api.updateItem).toHaveBeenCalledWith("1", {
        name: "テント",
        emoji: "",
        category: "携帯品",
        vehicleType: "car",
        storageLocation: undefined,
        notes: undefined,
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("編集フォームを開くと既存の絵文字が入力欄に反映され、変更を保存できる", async () => {
    const user = userEvent.setup();
    api.listItems.mockResolvedValue([
      { itemId: "1", name: "テント", emoji: "⛺", category: "住", vehicleType: "car" },
    ]);
    api.updateItem.mockResolvedValue({});
    render(<ItemsPage />);
    await screen.findByText("テント");

    const tentRow = screen.getByText("テント").closest("li");
    await user.click(within(tentRow).getByRole("button", { name: "テントを編集" }));

    const editForm = screen.getByDisplayValue("テント").closest("form");
    const emojiInput = within(editForm).getByLabelText("編集する絵文字");
    expect(emojiInput).toHaveValue("⛺");
    await user.clear(emojiInput);
    await user.type(emojiInput, "🏕️");
    await user.click(screen.getByRole("button", { name: "保存" }));

    await waitFor(() => {
      expect(api.updateItem).toHaveBeenCalledWith("1", {
        name: "テント",
        emoji: "🏕️",
        category: "住",
        vehicleType: "car",
        storageLocation: undefined,
        notes: undefined,
        defaultUsedForCar: true,
        defaultUsedForBike: true,
      });
    });
  });

  it("区分の絞り込みでバイクのみを選ぶと車の持ち物は表示されない", async () => {
    const user = userEvent.setup();
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.selectOptions(screen.getByLabelText("区分で絞り込み"), "bike");

    expect(screen.queryByText("テント")).not.toBeInTheDocument();
    expect(screen.getByText("タンクバッグ")).toBeInTheDocument();
  });

  it("区分の絞り込みですべてを選ぶと全件表示される", async () => {
    const user = userEvent.setup();
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.selectOptions(screen.getByLabelText("区分で絞り込み"), "bike");
    await user.selectOptions(screen.getByLabelText("区分で絞り込み"), "all");

    expect(screen.getByText("テント")).toBeInTheDocument();
    expect(screen.getByText("タンクバッグ")).toBeInTheDocument();
    expect(screen.getByText("さいふ")).toBeInTheDocument();
  });

  it("検索で品名・区分に合う持ち物だけを表示する（issue #569）", async () => {
    const user = userEvent.setup();
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.type(screen.getByLabelText("持ち物を検索"), "携帯品");

    expect(screen.queryByText("テント")).not.toBeInTheDocument();
    expect(screen.getByText("タンクバッグ")).toBeInTheDocument();
    expect(screen.getByText("さいふ")).toBeInTheDocument();
  });

  it("検索に合う持ち物が無いときはその旨を表示する（issue #569）", async () => {
    const user = userEvent.setup();
    render(<ItemsPage />);
    await screen.findByText("テント");

    await user.type(screen.getByLabelText("持ち物を検索"), "存在しない品名");

    expect(
      screen.getByText("条件に合う持ち物がありません。")
    ).toBeInTheDocument();
  });

  describe("持ち物の「既定で持っていく」実績（issue #221）", () => {
    it("一覧に既定で持っていくかどうかの状態が表示される", async () => {
      api.listItems.mockResolvedValue([
        {
          itemId: "1",
          name: "テント",
          category: "住",
          vehicleType: "both",
          defaultUsedForCar: true,
          defaultUsedForBike: false,
        },
      ]);
      render(<ItemsPage />);
      const tentRow = await screen.findByText("テント");

      expect(within(tentRow.closest("li")).getByText("既定: 車=持っていく / バイク=持っていかない")).toBeInTheDocument();
    });

    it("持ち物マスタ作成時、車のみを選ぶとバイクの既定チェックボックスは表示されない", async () => {
      const user = userEvent.setup();
      render(<ItemsPage />);
      await screen.findByText("テント");

      const createForm = screen.getByPlaceholderText("品名").closest("form");
      const [, vehicleSelect] = within(createForm).getAllByRole("combobox");
      await user.selectOptions(vehicleSelect, "車のみ");

      expect(within(createForm).getByLabelText("車で持っていく（既定）")).toBeInTheDocument();
      expect(within(createForm).queryByLabelText("バイクで持っていく（既定）")).not.toBeInTheDocument();
    });

    it("持ち物マスタ作成時、既定チェックを外すとdefaultUsedForCar: falseで作成する", async () => {
      const user = userEvent.setup();
      api.createItem.mockResolvedValue({ itemId: "4", name: "ランタン" });
      render(<ItemsPage />);
      await screen.findByText("テント");

      await user.type(screen.getByPlaceholderText("品名"), "ランタン");
      await user.type(
        screen.getByPlaceholderText("ジャンル（例: 調理、住、衣類）"),
        "キャンプ"
      );
      await user.click(screen.getByLabelText("車で持っていく（既定）"));
      await user.click(screen.getByRole("button", { name: "持ち物を追加" }));

      await waitFor(() => {
        expect(api.createItem).toHaveBeenCalledWith({
          name: "ランタン",
          emoji: "",
          category: "キャンプ",
          vehicleType: "both",
          defaultUsedForCar: false,
          defaultUsedForBike: true,
        });
      });
    });

    it("編集フォームを開くと既存のdefaultUsedForCar/defaultUsedForBikeが反映され、変更を保存できる", async () => {
      const user = userEvent.setup();
      api.listItems.mockResolvedValue([
        {
          itemId: "1",
          name: "テント",
          category: "住",
          vehicleType: "both",
          defaultUsedForCar: true,
          defaultUsedForBike: false,
        },
      ]);
      api.updateItem.mockResolvedValue({});
      render(<ItemsPage />);
      await screen.findByText("テント");

      const tentRow = screen.getByText("テント").closest("li");
      await user.click(within(tentRow).getByRole("button", { name: "テントを編集" }));

      const editForm = screen.getByDisplayValue("テント").closest("form");
      const carCheckbox = within(editForm).getByLabelText("車で持っていく（既定）");
      const bikeCheckbox = within(editForm).getByLabelText("バイクで持っていく（既定）");
      expect(carCheckbox).toBeChecked();
      expect(bikeCheckbox).not.toBeChecked();

      await user.click(carCheckbox);
      await user.click(bikeCheckbox);
      await user.click(screen.getByRole("button", { name: "保存" }));

      await waitFor(() => {
        expect(api.updateItem).toHaveBeenCalledWith("1", {
          name: "テント",
          emoji: "",
          category: "住",
          vehicleType: "both",
          storageLocation: undefined,
          notes: undefined,
          defaultUsedForCar: false,
          defaultUsedForBike: true,
        });
      });
    });
  });

  it("編集権限が無い場合は、一覧だけを表示し追加・編集・削除のUIを出さない（issue #572）", async () => {
    render(<ItemsPage canEdit={false} />);
    expect(await screen.findByText("テント")).toBeInTheDocument();

    expect(screen.queryByRole("button", { name: "持ち物を追加" })).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText("品名")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "テントを編集" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "テントを削除" })).not.toBeInTheDocument();
    expect(screen.getByText("追加・編集・削除は、管理者だけができます。")).toBeInTheDocument();
    expect(screen.getByRole("searchbox", { name: "持ち物を検索" })).toBeInTheDocument();
  });
});
