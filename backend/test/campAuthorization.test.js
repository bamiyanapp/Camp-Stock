import { describe, it, expect, vi } from "vitest";
import {
  assertCampOwner,
  isCampMember,
  assertCampMember,
} from "../src/services/campAuthorization.js";

// #90: 所有者・参加者の認可判定。サービス経由の間接確認だけでなく、
// 境界（所有者は参加記録を引かない、未認証は引かずに拒否）を直接固定する。
const camp = { campId: "camp-1", ownerUserId: "owner-1" };

describe("assertCampOwner", () => {
  it("所有者本人は通し、別人・未認証は403で拒否する", () => {
    expect(() => assertCampOwner(camp, "owner-1")).not.toThrow();
    expect(() => assertCampOwner(camp, "other-1")).toThrowError(
      expect.objectContaining({ statusCode: 403, code: "FORBIDDEN" })
    );
    expect(() => assertCampOwner(camp, null)).toThrowError(
      expect.objectContaining({ statusCode: 403 })
    );
  });
});

describe("isCampMember / assertCampMember", () => {
  it("所有者は参加記録を引かずに参加者とみなす", async () => {
    const repo = { get: vi.fn() };
    await expect(isCampMember(camp, "owner-1", repo)).resolves.toBe(true);
    expect(repo.get).not.toHaveBeenCalled();
  });

  it("参加記録があるユーザーは参加者、無いユーザーは403になる", async () => {
    const memberRepo = { get: vi.fn(async () => ({ campId: "camp-1", userId: "guest-1" })) };
    await expect(isCampMember(camp, "guest-1", memberRepo)).resolves.toBe(true);
    expect(memberRepo.get).toHaveBeenCalledWith("camp-1", "guest-1");

    const emptyRepo = { get: vi.fn(async () => null) };
    await expect(assertCampMember(camp, "stranger-1", emptyRepo)).rejects.toThrowError(
      expect.objectContaining({ statusCode: 403, code: "FORBIDDEN" })
    );
  });

  it("未認証（userIdなし）は参加記録を引かずに拒否する", async () => {
    const repo = { get: vi.fn() };
    await expect(isCampMember(camp, null, repo)).resolves.toBe(false);
    await expect(isCampMember(camp, undefined, repo)).resolves.toBe(false);
    expect(repo.get).not.toHaveBeenCalled();
  });
});
