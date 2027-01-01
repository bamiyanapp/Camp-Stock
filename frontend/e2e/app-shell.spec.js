import { test, expect } from "./coverageFixture.js"; // symlink
import { loginAs } from "./helpers.js";

// 画面の共通部分（アプリの共有、ログアウト、存在しないページ、無効な
// ログイン状態）を検証する（issue #568）。

const LOGIN_MESSAGE = "Camp Stockを利用するにはGoogleアカウントでログインしてください";

test("アカウントメニューからアプリを共有し、ログアウトできる", async ({
  page,
  context,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await loginAs(context, baseURL, "e2e-shell-user", "E2E共有ユーザー");
  await page.goto("/");

  await page.getByRole("button", { name: "アカウントメニュー" }).click();
  await page.getByRole("button", { name: "アプリを共有" }).click();
  await page.getByRole("button", { name: "URLをコピー" }).click();
  await expect(page.getByRole("button", { name: "コピーしました" })).toBeVisible();
  // 同じ名前の背景ボタンもあるため、モーダル内の先頭のボタンを押す
  await page.getByRole("button", { name: "閉じる", exact: true }).first().click();
  await expect(page.getByRole("button", { name: "コピーしました" })).not.toBeVisible();

  await page.getByRole("button", { name: "ログアウト" }).click();
  await expect(page.getByText(LOGIN_MESSAGE)).toBeVisible();
});

test("存在しないページからキャンプ一覧へ戻れる", async ({ page, context, baseURL }) => {
  await loginAs(context, baseURL, "e2e-not-found-user", "E2E迷子ユーザー");
  await page.goto("/e2e-no-such-page");

  await expect(page.getByText("ページが見つかりません")).toBeVisible();
  await page.getByRole("link", { name: "キャンプ一覧へ戻る" }).click();
  await expect(page.getByPlaceholder("キャンプ名")).toBeVisible();
});

test("ログイン状態が無効なときはログイン画面に戻る", async ({ page, context, baseURL }) => {
  // subの無いトークンは、バックエンドが401を返す
  await loginAs(context, baseURL, "", "E2E無効ユーザー");
  await page.goto("/");

  await expect(page.getByText(LOGIN_MESSAGE)).toBeVisible();
});
