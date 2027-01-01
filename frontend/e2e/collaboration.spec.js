import { test, expect } from "./coverageFixture.js"; // symlink
import { createAndOpenCamp, loginAs, uniqueSuffix } from "./helpers.js";

// 参加者がいるキャンプの操作（担当者の割り当て、参加者を外す、退出、
// 招待リンクの再発行）を検証する（issue #568）。
// 「今回使う」の切り替えは持ち物マスタの既定値を書き換え、他のテストに
// 影響するため、ここでは操作しない。

async function setupSharedCamp(page, context, baseURL, testInfo) {
  const suffix = uniqueSuffix(testInfo);
  const owner = { id: `e2e-owner-${suffix}`, name: `所有者${suffix}` };
  const guest = { id: `e2e-guest-${suffix}`, name: `参加者${suffix}` };
  const campName = `E2E共同${suffix}`;

  await loginAs(context, baseURL, owner.id, owner.name);
  await createAndOpenCamp(page, campName);
  const campPath = new URL(page.url()).pathname;
  await page.getByText("招待リンク", { exact: true }).click();
  const invitePath = new URL(await page.getByLabel("招待リンク").inputValue()).pathname;

  await loginAs(context, baseURL, guest.id, guest.name);
  await page.goto(invitePath);
  await expect(page.getByRole("heading", { name: `${campName}（車）` })).toBeVisible();

  return { owner, guest, campName, campPath, invitePath };
}

test("所有者は参加者を担当者に設定してから、キャンプから外せる", async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  const { owner, guest, campPath } = await setupSharedCamp(page, context, baseURL, testInfo);

  await loginAs(context, baseURL, owner.id, owner.name);
  await page.goto(`${campPath}/select-items`);
  const saved = page.waitForResponse(
    (res) => res.request().method() === "PUT" && res.url().includes("/items/")
  );
  await page.getByLabel("テントの担当者").selectOption({ label: guest.name });
  expect((await saved).ok()).toBe(true);

  await page.goto(campPath);
  const tent = page.getByRole("listitem").filter({ hasText: "テント" });
  await expect(tent.getByText(guest.name)).toBeVisible();

  await page.getByRole("button", { name: `${guest.name}を外す` }).click();
  await page.getByRole("button", { name: "外す", exact: true }).click();
  await expect(page.getByRole("button", { name: `${guest.name}を外す` })).not.toBeVisible();
});

test("参加者は退出でき、再発行前の招待リンクは使えなくなる", async ({
  page,
  context,
  baseURL,
}, testInfo) => {
  const { owner, campName, campPath, invitePath } = await setupSharedCamp(
    page,
    context,
    baseURL,
    testInfo
  );

  await page.getByRole("button", { name: "このキャンプから退出" }).click();
  await page.getByRole("button", { name: "退出する" }).click();
  await expect(page.getByPlaceholder("キャンプ名")).toBeVisible();
  await expect(page.getByRole("link", { name: `${campName}（車）` })).not.toBeVisible();

  await loginAs(context, baseURL, owner.id, owner.name);
  await page.goto(campPath);
  await page.getByText("招待リンク", { exact: true }).click();
  const inviteInput = page.getByLabel("招待リンク");
  await page.getByRole("button", { name: "再発行", exact: true }).click();
  await page.getByRole("button", { name: "再発行する" }).click();
  await expect(inviteInput).not.toHaveValue(new RegExp(`${invitePath}$`));

  await page.goto(invitePath);
  await expect(page.getByRole("alert")).toContainText("この招待リンクは無効です");
});
