import { expect } from "./coverageFixture.js"; // symlink
import { loginAsE2EUser } from "./auth.js";

// E2Eサーバー（in-memory repository）は全テスト・全再試行で共有される。
// 再試行で同じ名前のデータが重なって失敗しないように、利用者と名前は試行ごとに分ける。
export function uniqueSuffix(testInfo) {
  return `${testInfo.testId.slice(-6)}-${testInfo.retry}`;
}

// ログインするユーザーを切り替える。画面への反映には、この後のpage.goto()が必要。
export async function loginAs(context, baseURL, id, name) {
  await loginAsE2EUser(context, {
    baseURL,
    sub: id,
    name,
    email: `${id}@example.com`,
  });
}

// キャンプ一覧でキャンプを作成し、詳細画面を開く。
export async function createAndOpenCamp(page, name) {
  await page.goto("/");
  await page.getByPlaceholder("キャンプ名").fill(name);
  await page.getByRole("button", { name: "キャンプを作成" }).click();
  await page.getByRole("link", { name: `${name}（車）` }).click();
  await expect(page.getByRole("heading", { name: `${name}（車）` })).toBeVisible();
}
