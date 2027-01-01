import { test, expect } from "./coverageFixture.js"; // symlink
import { createAndOpenCamp, loginAs, uniqueSuffix } from "./helpers.js";

// キャンプの編集・検索と、積み込み状態の切り替えを検証する（issue #568）。

test("キャンプを検索して編集し、削除の確認は取り消せる", async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  const suffix = uniqueSuffix(testInfo);
  const before = `E2E編集前${suffix}`;
  const after = `E2E編集後${suffix}`;
  await loginAs(context, baseURL, `e2e-camp-edit-${suffix}`, "E2E編集ユーザー");

  await page.goto("/");
  await page.getByPlaceholder("キャンプ名").fill(before);
  await page.getByRole("button", { name: "キャンプを作成" }).click();
  await expect(page.getByRole("link", { name: `${before}（車）` })).toBeVisible();

  await page.getByLabel("キャンプを検索").fill("該当なしの名前");
  await expect(page.getByText("条件に合うキャンプがありません。")).toBeVisible();
  await page.getByLabel("キャンプを検索").fill("");

  await page.getByRole("button", { name: `${before}を編集` }).click();
  await page.getByRole("button", { name: "キャンセル" }).click();

  await page.getByRole("button", { name: `${before}を編集` }).click();
  await page.getByLabel("編集するキャンプ名").fill(after);
  await page.getByLabel("編集する開催日").fill("2030-05-03");
  await page.getByLabel("編集する移動手段").selectOption("bike");
  await page.getByRole("button", { name: "保存" }).click();
  await expect(page.getByRole("link", { name: `${after}（バイク）` })).toBeVisible();
  await expect(page.getByText("2030-05-03")).toBeVisible();

  await page.getByRole("button", { name: `${after}を削除` }).click();
  await page.getByRole("button", { name: "キャンセル" }).click();
  await expect(page.getByRole("link", { name: `${after}（バイク）` })).toBeVisible();
});

test("積んだ持ち物は積み込み済みタブに移り、チェックを外すと未済に戻る", async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  const suffix = uniqueSuffix(testInfo);
  await loginAs(context, baseURL, `e2e-packing-${suffix}`, "E2E積込ユーザー");
  await createAndOpenCamp(page, `E2E積込${suffix}`);

  await page.getByRole("tab", { name: "積み込み済み" }).click();
  await expect(page.getByText("積み込み済みの持ち物はありません。")).toBeVisible();

  await page.getByRole("tab", { name: "未済" }).click();
  await page.getByLabel("テントを積んだ").click();
  await page.getByRole("tab", { name: "積み込み済み" }).click();
  await expect(page.getByLabel("テントを積んだ")).toBeChecked();

  await page.getByLabel("テントを積んだ").click();
  await page.getByRole("tab", { name: "未済" }).click();
  await expect(page.getByLabel("テントを積んだ")).not.toBeChecked();
});
