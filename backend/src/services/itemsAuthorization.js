import { ForbiddenError } from "../lib/errors.js";

// 持ち物マスタ（全利用者の共有データ）を書き換えられるユーザーを判定する
// （issue #572）。adminUserIdsは、GoogleアカウントIDのカンマ区切り。
// 一覧が空の間は全員を管理者とし、未設定のままデプロイしても従来どおり動く。
export function createItemsAdminPolicy(adminUserIds = "") {
  const ids = new Set(
    adminUserIds
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean)
  );
  return (userId) => ids.size === 0 || ids.has(userId);
}

export function assertItemsAdmin(isItemsAdmin, userId) {
  if (!isItemsAdmin(userId)) {
    throw new ForbiddenError("only items admins can modify the item master");
  }
}
