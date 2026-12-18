import { test, expect } from "./coverageFixture.js"; // symlink
import { loginAsE2EUser } from "./auth.js";

// 招待リンク参加フロー（issue #568の未カバー主要フロー）。
// 所有者がキャンプを作成して招待リンクを取得し、別のユーザーとして
// そのリンクを開くと参加でき、詳細画面と参加者一覧に現れることを検証する。
// E2Eサーバーは全テストで共有されるため、名前はこのテスト専用にする。
test("招待リンクを開いた別ユーザーがキャンプに参加できる", async ({
  page,
  context,
  baseURL,
}) => {
  await loginAsE2EUser(context, {
    baseURL,
    sub: "e2e-invite-owner",
    name: "E2E招待する人",
    email: "e2e-invite-owner@example.com",
  });

  await page.goto("/");
  await page.getByPlaceholder("キャンプ名").fill("E2E招待キャンプ");
  await page.getByRole("button", { name: "キャンプを作成" }).click();
  await page.getByRole("link", { name: "E2E招待キャンプ（車）" }).click();
  await expect(
    page.getByRole("heading", { name: "E2E招待キャンプ（車）" })
  ).toBeVisible();

  // 招待リンク欄は既定で折り畳まれているため、summaryを開いてから読む
  await page.getByText("招待リンク", { exact: true }).click();
  const inviteUrl = await page.getByLabel("招待リンク").inputValue();
  expect(inviteUrl).toContain("/join/");

  // 別ユーザーに切り替えて、招待リンクを開く
  await loginAsE2EUser(context, {
    baseURL,
    sub: "e2e-invite-guest",
    name: "E2E招待される人",
    email: "e2e-invite-guest@example.com",
  });
  await page.goto(new URL(inviteUrl).pathname);

  // 参加が完了するとキャンプ詳細へ遷移し、参加者一覧に自分が現れる
  await expect(
    page.getByRole("heading", { name: "E2E招待キャンプ（車）" })
  ).toBeVisible();
  await expect(page.getByText("E2E招待される人", { exact: true })).toBeVisible();
  await expect(page.getByText("E2E招待する人（作成者）")).toBeVisible();
  // 参加者本人には退出ボタンが出て、招待リンク（所有者専用）は出ない
  await expect(
    page.getByRole("button", { name: "このキャンプから退出" })
  ).toBeVisible();
  await expect(page.getByLabel("招待リンク")).not.toBeVisible();
});

test("無効な招待リンクではエラーと一覧への戻り導線が出る", async ({
  page,
  context,
  baseURL,
}) => {
  await loginAsE2EUser(context, {
    baseURL,
    sub: "e2e-invite-invalid-user",
    name: "E2E無効リンクユーザー",
    email: "e2e-invite-invalid-user@example.com",
  });

  await page.goto("/join/e2e-no-such-invite-token");
  await expect(page.getByRole("alert")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "キャンプ一覧へ戻る" })
  ).toBeVisible();
});
