import { describe, it, expect } from "vitest";
import {
  createItemsAdminPolicy,
  assertItemsAdmin,
} from "../src/services/itemsAuthorization.js";

describe("createItemsAdminPolicy（issue #572）", () => {
  it.each([undefined, "", " , "])("一覧が空（%j）なら全員を管理者とする", (value) => {
    expect(createItemsAdminPolicy(value)("anyone")).toBe(true);
  });

  it("一覧がある場合は、含まれるユーザーだけを管理者とする（前後の空白は無視）", () => {
    const isItemsAdmin = createItemsAdminPolicy("111, 222 ");
    expect(isItemsAdmin("111")).toBe(true);
    expect(isItemsAdmin("222")).toBe(true);
    expect(isItemsAdmin("333")).toBe(false);
    expect(isItemsAdmin("11")).toBe(false);
    expect(isItemsAdmin(undefined)).toBe(false);
  });

  it("assertItemsAdminは管理者でなければForbiddenErrorを投げる", () => {
    const isItemsAdmin = createItemsAdminPolicy("111");
    expect(() => assertItemsAdmin(isItemsAdmin, "111")).not.toThrow();
    expect(() => assertItemsAdmin(isItemsAdmin, "333")).toThrow(
      expect.objectContaining({ statusCode: 403, code: "FORBIDDEN" })
    );
  });
});
