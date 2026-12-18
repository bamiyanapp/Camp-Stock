import { test, expect } from "./coverageFixture.js"; // symlink
import { loginAsE2EUser } from "./auth.js";

// 持ち物マスタの追加・削除と、キャンプ削除（確認ダイアログ経由）の
// 主要フローを検証する（issue #568）。E2Eサーバーは全テストで共有される
// ため、名前はこのテスト専用のものにして他テストと衝突させない。
test("持ち物マスタへ追加して削除できる", async ({ page, context, baseURL }) => {
  await loginAsE2EUser(context, {
    baseURL,
    sub: "e2e-items-user",
    name: "E2E持ち物ユーザー",
    email: "e2e-items-user@example.com",
  });

  await page.goto("/items");
  await page.getByLabel("品名", { exact: true }).fill("E2Eランタン");
  await page.getByLabel("新しいジャンル").fill("E2E用品");
  await page.getByRole("button", { name: "持ち物を追加" }).click();
  await expect(page.getByText("E2Eランタン")).toBeVisible();

  await page.getByRole("button", { name: "E2Eランタンを削除" }).click();
  await expect(page.getByText("持ち物を削除しますか")).toBeVisible();
  await page.getByRole("button", { name: "削除する" }).click();
  await expect(page.getByText("E2Eランタン")).not.toBeVisible();
});

test("キャンプを作成して確認ダイアログ経由で削除できる", async ({
  page,
  context,
  baseURL,
}) => {
  await loginAsE2EUser(context, {
    baseURL,
    sub: "e2e-camp-delete-user",
    name: "E2E削除ユーザー",
    email: "e2e-camp-delete-user@example.com",
  });

  await page.goto("/");
  await page.getByPlaceholder("キャンプ名").fill("E2E削除キャンプ");
  await page.getByRole("button", { name: "キャンプを作成" }).click();
  await expect(
    page.getByRole("link", { name: "E2E削除キャンプ（車）" })
  ).toBeVisible();

  await page.getByRole("button", { name: "E2E削除キャンプを削除" }).click();
  await expect(page.getByText("キャンプを削除しますか")).toBeVisible();
  await page.getByRole("button", { name: "削除する" }).click();
  await expect(
    page.getByRole("link", { name: "E2E削除キャンプ（車）" })
  ).not.toBeVisible();
});
