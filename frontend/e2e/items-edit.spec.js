import { test, expect } from "./coverageFixture.js"; // symlink
import { loginAs, uniqueSuffix } from "./helpers.js";

// 持ち物マスタの編集・検索・絞り込みを検証する（issue #568）。
// 車キャンプを使う他のテストの件数に影響しないよう、持ち物は「バイクのみ」にする。

test("持ち物を検索・絞り込みして編集できる", async ({ page, context, baseURL }, testInfo) => {
  const suffix = uniqueSuffix(testInfo);
  const before = `E2E寝袋${suffix}`;
  const after = `E2Eマット${suffix}`;
  await loginAs(context, baseURL, `e2e-item-edit-${suffix}`, "E2E持ち物編集ユーザー");

  await page.goto("/items");
  await page.getByLabel("絵文字", { exact: true }).fill("🛏");
  await page.getByLabel("品名", { exact: true }).fill(before);
  // 他のテストが区分を追加した後でも、新しい区分を入力できるようにする
  await page.getByLabel("ジャンル", { exact: true }).selectOption("__new__");
  await page.getByLabel("新しいジャンル").fill(`E2E寝具${suffix}`);
  await page.getByLabel("対象の移動手段").selectOption("bike");
  await page.getByLabel("バイクで持っていく（既定）").uncheck();
  await page.getByRole("button", { name: "持ち物を追加" }).click();

  const row = page.getByRole("listitem").filter({ hasText: before });
  await expect(row).toContainText("バイク=持っていかない");

  await page.getByLabel("持ち物を検索").fill("該当なしの名前");
  await expect(page.getByText("条件に合う持ち物がありません。")).toBeVisible();
  await page.getByLabel("持ち物を検索").fill(before);
  await page.getByLabel("区分で絞り込み").selectOption("car");
  await expect(page.getByText("条件に合う持ち物がありません。")).toBeVisible();
  await page.getByLabel("区分で絞り込み").selectOption("bike");
  await expect(row).toBeVisible();
  await page.getByLabel("持ち物を検索").fill("");

  await page.getByRole("button", { name: `${before}を編集` }).click();
  await page.getByRole("button", { name: "キャンセル" }).click();

  await page.getByRole("button", { name: `${before}を編集` }).click();
  await page.getByLabel("編集する品名").fill(after);
  await page.getByRole("button", { name: "保存" }).click();
  await expect(page.getByRole("listitem").filter({ hasText: after })).toBeVisible();
  await expect(page.getByText(before)).not.toBeVisible();

  // 後続のテストに持ち物を残さない
  await page.getByRole("button", { name: `${after}を削除` }).click();
  await page.getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText(after)).not.toBeVisible();
});
