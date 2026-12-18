import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import CampMembers from "./CampMembers.jsx";

// 参加者の除外・退出の導線は権限で出し分ける（issue #575）。
// 所有者だけが一般参加者を外せて、作成者自身は外せず、
// 退出ボタンは参加者本人にだけ出ることを固定する。
const members = [
  { userId: "owner-1", name: "作成者さん", email: "owner@example.com", role: "owner" },
  { userId: "member-1", name: "参加者さん", email: "member@example.com", role: "member" },
  { userId: "member-2", name: "", email: "noname@example.com", role: "member" },
];

describe("CampMembers（issue #575）", () => {
  it("参加者がいなければ何も表示しない", () => {
    const { container } = render(
      <CampMembers members={[]} isOwner isMember={false} onRemoveMember={vi.fn()} onLeave={vi.fn()} />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("作成者には（作成者）が付き、名前が無ければメールアドレスを表示する", () => {
    render(
      <CampMembers members={members} isOwner={false} isMember={false} onRemoveMember={vi.fn()} onLeave={vi.fn()} />
    );
    expect(screen.getByText(/作成者さん（作成者）/)).toBeInTheDocument();
    expect(screen.getByText(/noname@example\.com/)).toBeInTheDocument();
  });

  it("所有者には一般参加者を外すボタンだけが出て、押すと対象が渡る", async () => {
    const onRemoveMember = vi.fn();
    render(
      <CampMembers members={members} isOwner isMember={false} onRemoveMember={onRemoveMember} onLeave={vi.fn()} />
    );
    expect(screen.queryByRole("button", { name: "作成者さんを外す" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "参加者さんを外す" }));
    expect(onRemoveMember).toHaveBeenCalledWith(members[1]);
  });

  it("所有者以外には外すボタンが出ない", () => {
    render(
      <CampMembers members={members} isOwner={false} isMember onRemoveMember={vi.fn()} onLeave={vi.fn()} />
    );
    expect(screen.queryByRole("button", { name: /を外す$/ })).not.toBeInTheDocument();
  });

  it("退出ボタンは参加者本人にだけ出て、押すとonLeaveが呼ばれる", async () => {
    const onLeave = vi.fn();
    const { rerender } = render(
      <CampMembers members={members} isOwner={false} isMember onRemoveMember={vi.fn()} onLeave={onLeave} />
    );
    await userEvent.click(screen.getByRole("button", { name: "このキャンプから退出" }));
    expect(onLeave).toHaveBeenCalledTimes(1);

    rerender(
      <CampMembers members={members} isOwner isMember={false} onRemoveMember={vi.fn()} onLeave={onLeave} />
    );
    expect(
      screen.queryByRole("button", { name: "このキャンプから退出" })
    ).not.toBeInTheDocument();
  });
});
